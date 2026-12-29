<div align="center">

<br />

# StyleSeed

### Get a design system for your product.<br />Have your coding agent keep it on every screen.

<sub>Tell your agent what you are building. StyleSeed proposes a look and a palette (built from your key colour when you have one), draws one small screen of your product with them, and asks once whether to build it like that. The look is StyleSeed's own default, and it says so. Button and field sizes are its default too or, when you name a measured design system, StyleSeed's reading of that system. You decide. The decisions become the rules your agent reads before each screen, and the rendered result is checked. <b>Support experts, not replace them with a collection of tastes.</b> Open source, for Claude Code · Codex · Cursor.</sub>

<br />
<br />

<a href="https://styleseed-demo.vercel.app/showcase">
  <img src="showcase/v26-compare.png" width="720" alt="Same product, same prompt — left: default AI output, right: with StyleSeed rules locked" />
</a>

**Same product. Same prompt. Only the rules changed.**

</div>

**Tested on 120 rendered screens:** with StyleSeed's rules and up to three render → score → revise passes, Codex and Claude Code each scored **5.3 points higher** on an automated visual judge than with the prompt alone. This is a judge score, not a measured design-quality gain: the loop kept its best-scoring pass while the other conditions got one attempt, and the same judge guided the revisions. Rules alone showed no reliable change (Codex +1.6, Claude Code −3.7). **[Read BENCH-V1 and inspect the raw evidence →](https://styleseed-demo.vercel.app/gate)**

## Easy Start (30 seconds)

Our goal is repeatable application of expert judgment, not a claim of expert-level output today.
The engine compiles selected rules, preserves project choices, and supports code and rendered
checks. A score does not replace human design acceptance.
[Product principles](engine/PRODUCT-PRINCIPLES.md) · [Quality-first roadmap](ROADMAP.md)

**1. Open a terminal in your project folder and run this command.** Requires Node.js/npm.

> **Already installed?** [Update and consolidate your existing skill list](https://styleseed-demo.vercel.app/upgrade). One request covers the same install scope, verified backup, and revision checks.

```bash
npx -y skills add bitjaru/styleseed -a codex claude-code -y --copy
```

Installs the core skills for **Codex and Claude Code together, with no agent, skill, or install-mode menus**.
It copies the skills into this project. It does not install globally or change other projects.

**2. Send one message to your agent.** Start a fresh session if the skills do not appear.

- **Codex:** `$styleseed Help improve this screen. Preserve our existing design choices and show me what needs a decision.`
- **Claude Code:** `/styleseed Help improve this screen. Preserve our existing design choices and show me what needs a decision.`
- **Starting a new product?** `Set up a design system for this product. Tell me what you recommend and where each recommendation comes from, then wait for my decision.` (with `$styleseed` in Codex, `/styleseed` in Claude Code)

Only `styleseed` is registered. It selects the needed internal workflow from your request.
Choose unresolved design decisions together, then inspect the actual rendered result.

<details>
<summary>Only use one agent, or want to choose the options yourself?</summary>

- Codex only: `npx -y skills add bitjaru/styleseed -a codex -y --copy`
- Claude Code only: `npx -y skills add bitjaru/styleseed -a claude-code -y --copy`
- Cursor or another agent: `npx skills add bitjaru/styleseed` → your agent → Project → Copy.
- In the interactive list, **Codex is already included under Universal**. Do not look for it again under Additional agents.
- `-y` skips installer questions; it does not bypass your coding agent's tool permissions.

</details>

[Claude Code guide](https://styleseed-demo.vercel.app/claude-code-ui-design) · [Codex guide](https://styleseed-demo.vercel.app/codex-ui-design) · [See examples](https://styleseed-demo.vercel.app/showcase) · [Need help?](#troubleshooting--i-applied-styleseed-but-the-ui-still-looks-bad)

### Evaluating the repository?

Use the **[three-minute verification path](https://styleseed-demo.vercel.app/evaluate)** to test a
clean public install before trusting the README. The source-level
[evaluator quickstart](docs/EVALUATOR-QUICKSTART.md) then connects that install to the published
release manifest, Windows PowerShell evidence, CI, SBOM, benchmark boundary, and production build.

> **Want a first PR?** Fix a doc, add a regression fixture, improve a skin, or claim a
> [`good first issue`](https://github.com/bitjaru/styleseed/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22).
> Small docs and test fixes need no proposal. See the [15-minute contribution path](CONTRIBUTING.md#first-pr-in-about-15-minutes).

For a fixed evaluation version, use the **[v5.0.0 release archive](https://github.com/bitjaru/styleseed/releases/tag/v5.0.0)** and its checksums. The default `bitjaru/styleseed` command follows mutable `main`.

### Upgrading an existing 23-skill install

Reinstall through the same channel. Then ask `StyleSeed, consolidate my old skill entries`.
The update workflow verifies the new unified payload and archives only unmodified old `ss-*`
directories outside skill discovery; modified copies remain for review. Restart the agent session.
Use `$styleseed build` / `/styleseed build` instead of the former `$ss-build` / `/ss-build`
registrations. All 22 workflows remain bundled; selecting only `styleseed` is now sufficient.


## What the current rules check

StyleSeed ships **74 craft rules** and a **0–100 scored gate** that tells an installed agent to
revise screens below 80 before presentation. Checks must be interpreted through the selected
grammar and project contract, not as universal taste. The workflow must actually be invoked;
a markdown file alone cannot block delivery, and 80 points is not expert approval.

| Check | Why |
|---|---|
| Unselected default accent | require an intentional, recorded color role |
| Emoji as UI icons 🚗 🧺 ⭐ | inject random colors, render differently per OS |
| The icon-in-a-chip above every feature card | gen-1 AI tell — decoration pretending to be information |
| Same-weight cards that hide the current priority | the #1 machine-composed tell; truly equivalent options may share weight |
| Accidental flat-black backgrounds | use the selected grammar's surface model; explicit supported exceptions differ |
| Type sizes outside the selected scale | prevent unintentional hierarchy drift |
| Hardcoded hex in components | tokens only — otherwise the lock can't hold across screens |

<sub>Banning the defaults isn't enough — agents converge on new uniforms once the old ones are blocked. That's why the rules come with an enforced score-then-fix loop, not a checklist. [What happens after install ↓](#what-happens-after-easy-start)</sub>

<div align="center">

<br />

<a href="https://styleseed-demo.vercel.app">
  <img src="showcase/demo.gif" width="560" alt="Same chat UI morphing across Toss, Raycast, and Arc brand skins" />
</a>

**One component. Three token skins.** Same chat UI morphing across Toss · Raycast · Arc-inspired
token sets. A skin changes color and type material; a StyleSeed brand recipe changes the actual
geometry, containment, controls, collections, density, and motion.

<sub>Skins are *inspired-by* token sets, not recreations. [Compare the nine structural recipes →](https://styleseed-demo.vercel.app/recipes)</sub>

<br />

[![▶ Live Demo](https://img.shields.io/badge/▶_Live_Demo-Open-111111?style=for-the-badge&logoColor=white)](https://styleseed-demo.vercel.app)
&nbsp;
[![▶ Motion Gallery](https://img.shields.io/badge/▶_Motion_Gallery-Live-8B5CF6?style=for-the-badge&logoColor=white)](https://styleseed-demo.vercel.app/motion)

![74 design rules](https://badgen.net/badge/rules/74/8B5CF6)
![1 skill](https://badgen.net/badge/skills/1/6C5CE7)
![8 output grammars](https://badgen.net/badge/grammars/8/2563EB)
![5 adapters](https://badgen.net/badge/adapters/5/0F766E)
![9 brand recipes](https://badgen.net/badge/recipes/9/DB2777)
![8 palette recipes](https://badgen.net/badge/palettes/8/D56A45)
![7 brand skins](https://badgen.net/badge/skins/7/6C5CE7)
[![GitHub stars](https://badgen.net/github/stars/bitjaru/styleseed)](https://github.com/bitjaru/styleseed/stargazers)
[![License](https://badgen.net/github/license/bitjaru/styleseed)](https://github.com/bitjaru/styleseed/blob/main/LICENSE)
[![Mentioned in Awesome AI Tools for UI](https://awesome.re/mentioned-badge.svg)](https://github.com/maxbogo/awesome-ai-tools-for-ui)

<br />

**Expert decisions become repeatable instructions — not one universal aesthetic.**

**Judgment with implementation context** — decisions, applicability, and evidence, not just palettes &nbsp;·&nbsp;
**Right grammar for the result** — consumer service, operations, technical, editorial,
commerce, institutional, marketing, or sequential story &nbsp;·&nbsp;
**Real morphology choices** — nine brand recipes change structure and component selection,
not just palette &nbsp;·&nbsp;
**Generative palette engine** — any key color becomes OKLCH ramps, context-fit surfaces,
a scored companion, semantic roles, contrast evidence, CSS tokens, and media anchors; eight
recipes remain maintained product postures &nbsp;·&nbsp;
**Studio pipeline** — three directions, human selection, interaction scenes, image/video jobs,
working prototype, and a prototype-first reel &nbsp;·&nbsp;
**References become rules** — `/styleseed reference` compiles screenshots, URLs, Figma, or an existing
UI into an evidence-backed project grammar &nbsp;·&nbsp;
**Only the context you need** — `/styleseed resolve` compiles the chosen method into a small,
hash-verifiable project bundle &nbsp;·&nbsp;
**Beyond web UI** — adapters for product UI, social carousels, decks, documents, and graphics &nbsp;·&nbsp;
**Fights the AI tells** — the default indigo, the icon-chip cliché, template layouts, rainbow lists &nbsp;·&nbsp;
**Auxiliary proof gates** — code score + rendered pixel verification before you see it &nbsp;·&nbsp;
**Every agent** — ships `CLAUDE.md` + `AGENTS.md` + `.cursorrules` &nbsp;·&nbsp;
**A design lock that stops drift** &nbsp;·&nbsp;
**Free & MIT**

<br />

<a href="engine/ARCHITECTURE.md">
  <img src="assets/styleseed-architecture.svg" width="900" alt="StyleSeed engine architecture: intent and references become output grammars, combine with surface adapters and bounded project choices, then pass code and pixel gates" />
</a>

<sub>Core judgment × output grammar × surface adapter × domain/page × brand recipe × palette recipe × optional profile. [Read the architecture →](engine/ARCHITECTURE.md)</sub>

<br /><br />

<img src="showcase/v26-compare.png" width="840" alt="Same product, same prompt — only the rules changed. Hero: default indigo gradient text, sparkle badge and a placeholder mock vs a chosen emerald accent with the real product panel as the focal point. How-it-works: three identical icon-chip cards vs a hairline-joined numbered flow that reads designed." />

<sub>Full pages: [before](showcase/v26-before.png) · [after](showcase/v26-after.png) · **[more before/afters →](https://styleseed-demo.vercel.app/why)**</sub>

<sub>🔥 We ran an early version of *this page* through our own gate. **[It scored 58/100 → here's the receipt](https://styleseed-demo.vercel.app/scorecard)**</sub>

<br /><br />

<img src="showcase/style-gallery.png" width="840" alt="The same Relay product rendered in six StyleSeed presets — swiss (sharp grid, red), editorial (serif seasoning, oxblood), technical (dark, dense, teal), warm-dtc (pill, terracotta), minimal-mono (whitespace, one accent), brutalist-lite (hard borders, cobalt). Each is coherent and distinct, none looks generic." />

<sub>Same product, six looks — each one `/styleseed restyle <preset>` away. Coherent, distinct, never generic.</sub>

<br />

[Easy Start](#easy-start-30-seconds) · [Studio](https://styleseed-demo.vercel.app/studio) · [Palettes](https://styleseed-demo.vercel.app/palettes) · [Claude Code UI guide](https://styleseed-demo.vercel.app/claude-code-ui-design) · [Codex UI guide](https://styleseed-demo.vercel.app/codex-ui-design) · [Brand recipes](https://styleseed-demo.vercel.app/recipes) · [Architecture](engine/ARCHITECTURE.md) · [Engine + Recipes + Skins](#how-it-works-engine--recipes--skins) · [Motion](#named-motion-system) · [Skills](#one-skill-22-internal-workflows) · [Wiki](../../wiki) · [한국어](README-KR.md)

<br />

</div>

---

## What happens after Easy Start

**Why the prompt installs first:** the context compiler and quality gates can only *run* when the
skills are installed. Installing turns `STYLESEED.md` into a small source-hashed rule bundle,
then actually scores and fixes the result before you see it. Without installation,
[`llms.txt`](https://styleseed-demo.vercel.app/llms.txt) still tells any agent how StyleSeed is
structured and where its machine-readable catalog lives, but compilation and gates become a
weaker manual path. Works with **Claude Code (`CLAUDE.md`), Codex / Amp / Gemini CLI
(`AGENTS.md`), and Cursor (`.cursorrules`)** — StyleSeed ships all three. (Planning first is what
keeps the result from looking random — see [Troubleshooting](#troubleshooting--i-applied-styleseed-but-the-ui-still-looks-bad).)

**What your agent actually does with StyleSeed loaded:**

```text
you    ▸  build me a billing settings page
agent  ▸  (plan mode) key color? for billing I'd go deep teal — #0F766E, mood: sharp · calm ·
          trustworthy (not the default indigo). Motion: Snap. ok?  ▸ y
agent  ▸  ✓ wrote STYLESEED.md — skin, accent, font, radius, motion locked for project-scoped visual work
agent  ▸  building… running the quality gate before I show you anything
gate   ▸  ✗ two accent colors   ✗ "normal" rows colored   ✗ no empty state   → fixing
agent  ▸  ✓ 88/100 — one accent, grey normal states, real empty/error states. here's the page.
```

**The `STYLESEED.md` lock is the anti-drift mechanic.** Your skin, key color, radius, and motion get written once. Installed project instructions and StyleSeed skills re-read it for visual work, so those decisions can survive new screens and sessions. When the build workflow runs, the Quality Gate reviews and fixes the UI (rainbow lists, two accents, missing states) before presentation — and it can [retrofit an old generic build](#already-built-something-generic-retrofit-it) too.

> **The method stays open and portable.** The sources are plain markdown; installation adds the
> deterministic context compiler, manifest, and executable gates. If installation is unavailable,
> [`llms.txt`](https://styleseed-demo.vercel.app/llms.txt) gives any agent the portable routing
> contract, but it cannot provide the same reproducible local compile by itself.

**Want the single StyleSeed skill too** (the `styleseed` router plus 22 `ss-*` workflows for Studio, context resolution, setup, build, review, score, and verification)?

```bash
npx -y skills add bitjaru/styleseed -a codex claude-code -y --copy
```
Installs one self-contained StyleSeed skill into Codex and Claude Code in this project.
For other agents, use the interactive command in Easy Start. Then run
`/styleseed setup` → `/styleseed resolve` in Claude Code or `$styleseed setup` → `$styleseed resolve` in Codex (you can
also choose StyleSeed from Codex's `/skills` picker). The resolver writes a targeted
`.styleseed/effective-rules.md` bundle plus a source-hash manifest, so the agent does not need
the 220KB full handbook for every task. Your agent may ask you to approve tools on first use.
No install possible? Read [`llms.txt`](https://styleseed-demo.vercel.app/llms.txt) for the
portable routing contract.

<details>
<summary>Claude Code plugin marketplace</summary>

`npx skills add` copies the skills into your project and works across every supported agent, so it
stays the recommended path. If you would rather have Claude Code manage StyleSeed as a versioned
plugin it can update in place, this repository is also a marketplace:

```bash
claude plugin marketplace add bitjaru/styleseed
claude plugin install styleseed@styleseed
```

Both paths install the same public skill with 22 internal workflows. The optional `ss-learn` extension is in neither.

</details>

**Your agent, its exact path:**

| Your agent | Reads | Fastest install |
|---|---|---|
| **Claude Code** | `CLAUDE.md` + `/styleseed` | `npx -y skills add bitjaru/styleseed -a claude-code -y --copy` |
| **Cursor** | `.cursorrules` | `cp engine/.cursorrules .cursorrules` — or paste the prompt above |
| **Codex** | `AGENTS.md` + `$styleseed` (`.agents/skills`) | `npx -y skills add bitjaru/styleseed -a codex -y --copy` |
| **Amp · Gemini CLI** | `AGENTS.md` + skills | `npx skills add bitjaru/styleseed` |
| **Windsurf · Copilot · any other** | supported agent skills, or portable guidance | use the interactive installer; reading `llms.txt` alone does not execute local checks |

<sub>More paths (manual copy, Cursor, awesome-design-md brands) in [Install by hand](#install-by-hand) below.</sub>

---

## Who is this for?

- You asked **Claude Code** or **Cursor** to build a dashboard and it came out amateur-looking
- You're **vibe coding** a SaaS app with no design system yet, so every new screen comes out different
- You use **shadcn/ui** but the output still feels generic
- You want Toss-like consumer refinement **only where that grammar fits**, not on every output
- You make social carousels, decks, reports, covers, or other vibe-coded visual artifacts
- You have references and want their repeatable design language extracted instead of cloned
- You're building a **Claude Code skill** or **Cursor rules** setup for design
- You ship fast with AI and need professional UI that doesn't look AI-generated

Spacing feels wrong? [Inspect the live 64px → 12px CSS inheritance repair](https://styleseed-demo.vercel.app/fix-ui-spacing), then try the prompt on your own screen. This is a synthetic regression example, not a customer outcome or an optimal-spacing claim.

## Where StyleSeed fits among design-AI skills

Design skills for coding agents are a crowded field now. Hallmark, Impeccable and Taste Skill make a
new screen look designed; Impeccable also keeps a `DESIGN.md` and checks code against its tokens.
StyleSeed works on what happens after the first screen: keeping one product consistent across
screens, sessions and teammates.

| | **StyleSeed** | Design skills (Hallmark, Impeccable, Taste) | `DESIGN.md` collections | UI generators (Claude Design, v0…) |
|---|---|---|---|---|
| Keeping decisions across sessions | a rule bundle compiled per screen from a settings file; same settings give the same bundle, hash-checked | Impeccable: `DESIGN.md` plus a detector; Hallmark: optional `design.md` lock | the agent re-reads the file | ❌ |
| What is stored | decisions (domain, page type, grammar, palette posture) and the per-screen rules built from them | token values and prose | token values | ❌ |
| Palette | computed from one key colour in OKLCH, contrast-corrected, deterministic | chosen by the agent or from a theme catalogue | listed | the model's choice |
| Checks | 6 deterministic source checks, rendered measurement at 1440 and 390, an 8-category rubric score | Impeccable: 62 deterministic rules and an edit hook; Hallmark and Taste: browser lint | ❌ | ❌ |
| Where the rules come from | the maintainer's stated reasons: every catalog rule is at evidence level `inferred`. [`research/cases`](research/cases/README.md) collects public sources, evidence levels and counterexamples; no rule cites a case yet | the author's experience; Taste: a 247-site study | scraped brands | ❌ |
| Best at | many screens of one product | one striking new page (Hallmark, Taste); refining an existing screen (Impeccable) | the brand look | a first draft |

They combine. A `DESIGN.md` or a generator's first draft can feed StyleSeed's rules, and where
another skill already does a job well, StyleSeed does not claim it. Checked against each project's
README on 2026-11-02.

## What it actually enforces (a taste)

The engine records decisions with their task, allowed variation, and verification needs:

- **Attention follows the task** — a personal summary may lead with one value; monitoring may use equally weighted comparison panels.
- **Color has stable roles** — action, status, category, brand, and content can use different hues while remaining distinguishable without color alone.
- **Type preserves meaning** — a large balance with a smaller unit is one option; tabular values, prose, and approved script-specific scales need other relationships.
- **Geometry follows component roles** — containers, controls, focus outlines, and avatars can differ coherently within one system.
- **Separation fits the context** — whitespace, tone, borders, and shadows may work separately or together; there is no mandatory shadow recipe.
- **Equivalent information repeats** — use consistent rows and comparison panels; vary when priority, data question, or narrative role changes.
- **Content supplies specificity** — use real product evidence, actual data series, and relevant media with intentional crops and fallbacks.
- **Access and function remain binding** — preserve contrast, labels, focus, operable targets, meaningful states, and a complete reduced-motion result.

Defaults guide a project without an established system; they do not replace approved choices.
[Research scope, counterexamples, and the 18 corrections →](research/design-patterns-2026-10-13/README.md)

[See all 74 rules →](engine/DESIGN-LANGUAGE.md) · [the craft & coherence laws →](engine/VISUAL-CRAFT.md)

## Data vs Judgment

Tokens and components are necessary, but they do not explain every design decision. Agents also
need to know when a pattern applies, why it fits the task, which choices are approved, and how
to handle exceptions. Expert judgment and implementation material need to travel together.

StyleSeed's goal is to make that judgment repeatable while leaving intent, tradeoffs, and
acceptance with people. The current engine is a starting point; component-context experiments
and independent human evaluation are the next steps, not completed capabilities.

<div align="center">
  <a href="https://styleseed-demo.vercel.app/how-it-thinks">
    <img src="assets/coherence-mixed-vs-unified.svg" width="840" alt="Two consumer-summary cards illustrate one way to coordinate action colors, type, and container shapes. Other role systems can use multiple colors and radii." />
  </a>
</div>

<br />

**[See the before/after →](https://styleseed-demo.vercel.app/why)** — the same dashboard brief, generated generically vs. with the 74 rules applied. Every fix annotated with the rule behind it.

StyleSeed is a **design-method engine** — 74 craft rules, 8 output grammars, 5 surface
adapters, 48 components, a reference compiler, a named motion system, and one agent skill with 22 internal workflows:

```
"Use the approved semantic roles rather than inventing component-local colors."
"Select grouping and density for the task, not for a favorite template."
"Preserve the project's type and surface system across screens."
"Loading, empty, error, and recovery states are part of the implementation."
"Record unsupported choices instead of silently changing the design system."
```

StyleSeed organizes maintained guidance by grammar, adapter, domain, and project choices,
then compiles the selected context for the agent. Defaults are not universal expert decisions:
unsupported project choices need an explicit review, not a silent palette or component swap.

<div align="center">
  <img src="showcase/light-hero.png" width="260" alt="Light mode" />&nbsp;&nbsp;&nbsp;&nbsp;<img src="showcase/dark-hero.png" width="260" alt="Dark mode" />
  <br />
  <em>Same engine, different token skins. Examples, not proof that expert review is unnecessary.</em>
</div>

<details>
<summary><strong>See full page</strong></summary>
<div align="center">
  <img src="showcase/light-full.png" width="260" alt="Light full" />&nbsp;&nbsp;&nbsp;&nbsp;<img src="showcase/dark-full.png" width="260" alt="Dark full" />
</div>
</details>

## Works with Claude Design

[Claude Design](https://claude.ai/design/) generates UI fast — but it still picks `#000` for text, reaches for six accent colors, and floats cards with no background separation. The missing piece isn't more templates. It's the 74 rules that tell the model *when* to use which pattern and *why*.

**StyleSeed + Claude Design together:**

1. Claude Design generates the layout and components (fast scaffolding)
2. StyleSeed's 74 rules refine the output (design judgment layer)
3. Brand skins make it look like your brand, not like "AI made this"

Drop `DESIGN-LANGUAGE.md` into your Claude Design workflow and the same model produces noticeably more refined output — without changing a single prompt.

### "Why not just use the official `frontend-design` skill?"

Use both — they solve different halves of the problem. Anthropic's official [`frontend-design`](https://github.com/anthropics/skills) skill scaffolds a clean screen fast, and it's a great starting point. StyleSeed is the layer **on top**:

| | Official `frontend-design` | **StyleSeed** |
| --- | --- | --- |
| Gets you a coherent screen | ✅ | ✅ |
| Names & bans the generic-AI tells | — | ✅ by name (default indigo, icon-chip, rainbow lists…) |
| Scored gate that fixes before you see it | — | ✅ `/styleseed score` loops to ≥80 |
| Locks decisions so they don't drift across prompts | — | ✅ `STYLESEED.md` |
| Presets + dials to move the whole look at once | — | ✅ `/styleseed restyle`, `/styleseed dial` |

Official gets you *coherent*. StyleSeed keeps you from looking *templated*. Run the official skill to scaffold, then let StyleSeed's gate refine and enforce.

## Install by hand

The fastest path is the [single-command install](#easy-start-30-seconds) above. To wire StyleSeed into an existing project manually, use one of the options below.

> **New to this? Read top to bottom — every step matters.** The most common
> mistake is expecting setup to work before the skill is installed. Claude
> Code scans `.claude/skills/`; Codex scans `.agents/skills/`.
> Windows users can follow the copy-pasteable [PowerShell verification path](docs/WINDOWS-INSTALL.md).
> Reviewers can run the end-to-end [evaluator quickstart](docs/EVALUATOR-QUICKSTART.md).

### Option 1: Interactive Setup (Recommended)

**Step 1 — Install the skills.** For Codex and Claude Code together:

```bash
npx -y skills add bitjaru/styleseed -a codex claude-code -y --copy
```

For a manual project-local install, clone StyleSeed and copy the canonical
skill folders into the path your agent scans:

```bash
git clone https://github.com/bitjaru/styleseed.git /tmp/styleseed

# Claude Code
mkdir -p .claude/skills
cp -r /tmp/styleseed/engine/.claude/skills/* .claude/skills/

# Codex (repository-scoped skills)
mkdir -p .agents/skills
cp -r /tmp/styleseed/engine/.claude/skills/* .agents/skills/
```

**Step 2 — Start a fresh agent session**, open your project, and invoke setup:

```text
Claude Code: /styleseed setup
Codex:       $styleseed setup   # or open /skills and choose styleseed
```

Setup then:
1. Works out the product job, output grammar, brand recipe, and palette from your request
2. Draws one small screen of your product in those colors and sizes
3. Asks one question: shall I build it like this? You can say what looks wrong, give your brand color, or name a measured design system
4. Writes `STYLESEED.md` and compiles the rule bundle
5. Builds the first screen, scores it, and checks it rendered

> Don't see the skills? For Claude Code, check `.claude/skills/` and use the
> `/styleseed` command. For Codex, check `.agents/skills/`, open `/skills`, or invoke
> `$styleseed setup`. Start a new session after installing if discovery looks stale.

### Option 2: Manual Setup

Already did step 1 above? These commands copy the rest of the engine into a typical `src/`-based React project. **The source folder is `engine/`** (replace `/tmp/styleseed` with wherever you cloned it):

```bash
# Design reference + AI guide
mkdir -p .claude
cp /tmp/styleseed/engine/DESIGN-LANGUAGE.md .claude/DESIGN-LANGUAGE.md
cp /tmp/styleseed/engine/CLAUDE.md          ./CLAUDE.md

# Styles and components
mkdir -p src/styles src/components
cp -r /tmp/styleseed/engine/css/*        src/styles/
cp -r /tmp/styleseed/engine/components/*  src/components/

# Pick a skin — copy its theme.css alongside the other css files
cp /tmp/styleseed/skins/stripe/theme.css src/styles/theme.css
```

### Option 3: Just give AI the URL

```
Refer to https://github.com/bitjaru/styleseed — read engine/CLAUDE.md 
and engine/DESIGN-LANGUAGE.md, then build a SaaS dashboard.
Use skins/stripe/theme.css for the color palette.
```

### Option 4: Cursor

```bash
cp engine/.cursorrules your-project/.cursorrules
```

<sub>The core workflows share resolver and verification tools. Keep the core package together; use the router to choose which workflow to invoke.</sub>

## Troubleshooting — "I applied StyleSeed but the UI still looks bad"

For installation, configuration, or stale-evidence problems, first run the [read-only project
doctor](docs/PROJECT-DOCTOR.md). It separates a healthy installation and current compiled rules
from missing or invalid evidence; it does not claim that a screen looks good.

The honest reason: **consistency comes from constraints.** If you used a bare *"apply StyleSeed"*
prompt (without the plan-mode + key-color + quality-gate steps [the prompt above](#easy-start-30-seconds)
includes), the agent reads a summary once and improvises — so colors land at random and there's
no key color. The reference demo ([styleseed-demo.vercel.app](https://styleseed-demo.vercel.app))
came out polished because it was built with the full rules in context and iterated with
`/styleseed review` — not one-shot. Recreate those conditions:

1. **Plan first.** In Claude Code press <kbd>Shift</kbd>+<kbd>Tab</kbd> to enter **Plan Mode**, then decide the design **one step at a time, with full context**, before any code is written. This is the single biggest fix.
2. **Select the output grammar, adapter, and primary action color.** Additional hues need stable
   semantic, categorical, editorial, or brand roles. No role = random color drift.
3. **Compile only the selected rules:** run `/styleseed resolve` or `$styleseed resolve`, then make the agent
   read `.styleseed/effective-rules.md`. The manifest pins selections and hashes. Use
   `llms-full.txt` only to debug an unresolved source ambiguity.
4. **Lock the decisions in a file.** Run `/styleseed setup` (or just ask the agent to "write a `STYLESEED.md` design lock"). It records your skin, key color, radius, and motion in `STYLESEED.md` at the repo root. Install the provider's project entry (`CLAUDE.md`, `AGENTS.md`, or `.cursorrules`) or invoke the installed StyleSeed skill so visual tasks actually read the lock. This is the single strongest fix for inconsistency.
5. **Be specific:** *"Build a dashboard in the Linear skin, one blue accent, Snap motion, following StyleSeed's rules"* beats *"build a dashboard."*
6. **Check & iterate.** Run `/styleseed review` or `/styleseed score`, or tell it: *"self-check the effective grammar — coherent geometry, stable color roles, real empty/loading/error states — and fix violations."* If it drifts: *"re-read CLAUDE.md and fix the coherence violations."*

> **More constraints = less variance.** Plan mode + a pinned key color + installed rules + a review pass is the difference between "looks generated" and "looks designed."

## Already built something generic? Retrofit it

StyleSeed isn't only for new screens — it's **the design counterpart to a code review** for UI you
already shipped. If an earlier build looks *coherent but generic* (an unchosen default indigo, body
text that is hard to read at its real viewport, the same Lucide-icon-in-a-pale-chip on every card,
equal emphasis that hides what matters now):

1. **`/styleseed score src/…`** — grades the screen 0–100 and names the exact "AI-made" tells (unchosen
   default accent, icon-chip cliché, body type outside the approved scale or unreadable at its real
   viewport, missing task-appropriate attention, missing states).
2. **`/styleseed review src/…`** — the design code-review. It is read-only: it cites the selected
   contract for each problem and recommends fixes (retint to your key color, drop the chips, correct
   the type roles, restore the current priority). Ask the agent to apply them, then re-score to **≥80**.
3. **`/styleseed update` → Retrofit** — no design lock yet? It writes a `STYLESEED.md` (mood, key color,
   font, surface) so the whole project stops drifting, then upgrades screen by screen.

The rules got stronger in [v2.5.0](https://github.com/bitjaru/styleseed/releases/tag/v2.5.0), so a
screen that passed the old bar may score lower now — that's the point. Fixing it is what makes it
stop looking AI-made.

## How It Works: Engine + Recipes + Skins

```
┌─────────────────────────────────────────────────┐
│  StyleSeed Engine (brand-agnostic)              │
│                                                 │
│  74 rules · 8 grammars · 5 adapters · 1 skill │
│  Layout · Composition · Typography · UX · A11y  │
└──────────────────────┬──────────────────────────┘
                       │
             Pick a recipe ↓
                       │
  calm · native · enterprise · developer · commerce
  public service · creative · editorial · expressive
                       │
               Apply a skin ↓
                       │
    ┌──────┬──────┬──────┬──────┬──────┬─────────┐
    │ Toss │Stripe│Linear│Vercel│Notion│ 58 more │
    │      │      │      │      │      │(awesome)│
    └──────┴──────┴──────┴──────┴──────┴─────────┘
```

**Engine** = how the artifact is judged (design intelligence)
- 74 visual design rules (layout, composition, rhythm, forbidden patterns)
- 48 React components (32 primitives + 16 patterns)
- A named motion system (5 seeds + a copy-paste keyword library)
- 22 internal workflows (Studio, context compiler, reference compiler, setup, UI, motion, UX, and accessibility; learning is a separate extension)
- 8 maintained semantic palette recipes, with validated project overrides

**Brand recipe** = how the artifact is shaped (morphology)
- 9 maintained choices in [`BRAND-RECIPES.md`](engine/BRAND-RECIPES.md)
- Changes containment, radius/border/elevation, navigation, controls, collections, density,
  responsive behavior, and motion
- Carries source lineage without official logos, assets, fonts, copy, or trademarked arrangements

**Palette recipe** = how color roles relate (semantic hierarchy)
- 8 maintained choices in [`PALETTE-RECIPES.md`](engine/PALETTE-RECIPES.md)
- Binds canvas, surface, navigation chrome, text, action, status, focus, and generated-media anchors
- Every required text/action/focus pair passes deterministic contrast validation

**Skin** = semantic color and type material (visual identity)
- Just a `theme.css` file with color variables
- 7 built-in skins: Toss, Stripe, Linear, Notion, Raycast, Arc, Vercel
- 58+ more available from [awesome-design-md](https://github.com/VoltAgent/awesome-design-md)
- Or create your own (change `--brand` and you're done)

**Data repos** ([awesome-design-md](https://github.com/VoltAgent/awesome-design-md)) = paint colors.
**StyleSeed** = the rulebook for where to put the paint. Use them together: they provide the skin,
StyleSeed provides the brain. (Full comparison in [Where StyleSeed fits](#where-styleseed-fits-among-design-ai-skills).)

## Named Motion System

<div align="center">
  <a href="https://styleseed-demo.vercel.app/motion">
    <img src="showcase/motion-gallery.gif" width="720" alt="StyleSeed motion gallery — flashy named moves: tilt-3d, magnetic, glow-pulse, gradient-sweep, blob-morph, spotlight" />
  </a>
  <br />
  <em>Flashy, named, copy-paste moves — live at <a href="https://styleseed-demo.vercel.app/motion">/motion</a></em>
</div>

<br />

StyleSeed gives motion a **vocabulary** for projects that need it. Preserve approved motion roles first; a named recipe, a fade, an instant state change, or a static page can each fit the task. The optional library has two layers:

**1. Seeds = personality.** Five named presets, each a spreadable framer-motion recipe in five contexts (`entrance` / `exit` / `hover` / `press` / `layout`):

| Seed | Vibe | Inspiration |
|------|------|-------------|
| **Spring** | bouncy, energetic, playful | Arc, Toss |
| **Silk** | smooth, elegant, continuous | Stripe, Linear |
| **Snap** | instant, decisive, precise | Raycast, Linear |
| **Float** | weightless, gentle, dreamy | Apple |
| **Pulse** | rhythmic, alive, punchy | Discord, music apps |

```tsx
import { spring } from "@engine/motion";

<motion.button {...spring.hover} {...spring.press}>Save</motion.button>
```

**2. Keywords = distinctive moves.** A library of copy-paste named motions behind one handle — `toggle-flip`, `toggle-curtain`, `reveal-blur`, `pop-in`, `tilt-3d`, `magnetic`, `glow-pulse`, `confetti-pop`, `shimmer`, and more. Say the keyword while vibe coding (or run `/styleseed motion toggle-flip`) and the same recipe lands in your code.

▶ **[Preview & copy every motion at the live gallery →](https://styleseed-demo.vercel.app/motion)**
&nbsp;·&nbsp; [Vibe-code your own → the motion guide](https://styleseed-demo.vercel.app/motion/guide)

**Motion is scoped by the task and surface.** Choose it for feedback, orientation, or an approved narrative purpose:

| Surface | Motion posture |
|---|---|
| **App / dashboard / data / forms** | Keep reading and interaction responsive. Motion may explain state or provide feedback; it must not delay essential values or obscure comparisons. |
| **Marketing / landing / brand pages** | A static page is valid. When the narrative benefits, optional scroll-linked reveals, sticky sequences, parallax, or richer media may support it. |

Preserve native scroll control, immediate access to content and actions, and a complete reduced-motion result. Prefer compositor-friendly animation where suitable, and measure performance and behavior on the target devices. Motion is optional; a preset name or animation count is not a quality test. <sub>(Rules: DESIGN-LANGUAGE §43 · PAGE-TYPES → Landing)</sub>

All seeds auto-respect `prefers-reduced-motion`, and the `/styleseed motion` skill pulls every recipe from one source of truth — so motion stays consistent no matter who (or what) writes the code.

## Available Skins

| Skin | Style | Source |
|------|-------|--------|
| **[toss](skins/toss/)** | Korean fintech — purple, minimal, data-focused | Original |
| **[stripe](skins/stripe/)** | Professional — indigo, clean, multi-layer shadows | awesome-design-md |
| **[linear](skins/linear/)** | Dark-first — violet, minimal, developer-focused | awesome-design-md |
| **[vercel](skins/vercel/)** | Monochrome — black & white, geometric | awesome-design-md |
| **[notion](skins/notion/)** | Warm — blue accent, friendly, warm neutrals | awesome-design-md |
| **[raycast](skins/raycast/)** | Dark, punchy — red accent, snappy, launcher energy | awesome-design-md |
| **[arc](skins/arc/)** | Playful — bold gradients, rounded, expressive | awesome-design-md |
| **58+ more** | Any brand from [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | Not included, and setup does not fetch it: [copy its colors by hand](skins/_from-awesome-design-md/) into a skin (tokens) |

## Engine Contents

```
engine/
├── CLAUDE.md                 # AI reads this automatically
├── AGENTS.md                 # Codex and other AGENTS.md-compatible agents
├── DESIGN-LANGUAGE.md        # 74 visual design rules (brand-agnostic)
├── .claude/skills/styleseed/ # One registered skill
│   ├── SKILL.md              # Route the user's request
│   └── workflows/           # 22 internal workflows, each with WORKFLOW.md
│       ├── ss-resolve/       # Compiler and runtime
│       ├── ss-build/         # Build loop
│       ├── ss-verify/        # Rendered evidence
│       └── …                # Setup, tokens, review, motion, update, etc.
├── motion/                   # 5 motion seeds + keyword library
├── components/
│   ├── ui/                   # 32 primitives (shadcn/ui + motion)
│   └── patterns/             # 16 dashboard patterns
├── css/                      # base.css, fonts.css, index.css
├── tokens/                   # 6 JSON token files
├── utils/                    # Formatting utilities
├── icons/                    # Custom SVG icon library
└── scaffold/                 # Vite 6 + React 18 starter
```

## One Skill, 22 Internal Workflows

### Setup
| Skill | What It Does |
|-------|-------------|
| `/styleseed` | **Route a general request** — resolve the current artifact and choose exactly one first StyleSeed workflow |
| `/styleseed studio` | **Run creative direction end to end** — role-based references → three directions → human selection → interaction/media plans → working prototype → temporal and visual evidence |
| `/styleseed resolve` | **Compile only the active context** — lock → grammar + adapter + domain/page + brand recipe + profile + craft baseline → small bundle + source-hash manifest |
| `/styleseed build` | **The whole loop, enforced** — lock the look → build → score → fix to ≥80 → *then* show. Use this instead of building UI free-hand |
| `/styleseed reference` | **Compile references into a project grammar** — evidence, confidence, semantic tokens, anti-patterns, and a transfer validation artifact |
| `/styleseed dial` | Turn one axis up/down deterministically — `density denser`, `radius sharper`, `color more-muted`, `weight bolder`. Moves many tokens together, keeps the guardrails, re-gates |
| `/styleseed restyle` | Re-style to a named aesthetic — `swiss` · `editorial` · `technical` · `warm-dtc` · `minimal-mono` · `brutalist-lite`. A coherent coordinate, not a stacked filter |
| `/styleseed setup` | **One question with a picture** — works out the grammar, look, and colors from your request, draws a small screen of your product, and asks whether to build it like that |

### UI — Build It Right
| Skill | What It Does |
|-------|-------------|
| `/styleseed component` | Generate components following design conventions |
| `/styleseed page` | Scaffold pages with proper layout structure |
| `/styleseed pattern` | Compose UI patterns (card grid, chart, list) |
| `/styleseed motion` | Apply a named motion — a seed or a keyword move (`toggle-flip`, `tilt-3d`...) |
| `/styleseed review` | Audit code for design system violations |
| `/styleseed tokens` | View, add, or modify design tokens |
| `/styleseed a11y` | Accessibility audit (WCAG 2.2 AA) |
| `/styleseed lint` | Quick automated lint — catches common violations in seconds |
| `/styleseed score` | Score UI quality 0-100 with a category breakdown + prioritized fix list (reads the code) |
| `/styleseed verify` | **The visual gate** — render the screen, screenshot it, score what you *see* (dead whitespace, unloaded fonts, a priority that is hard to find, blank empty states), fix + re-render in a build or fix task |
| `/styleseed update` | Pull latest engine updates — analyzes your project and updates safely |

### UX — Flows, audits, and copy with the reasoning written down
| Skill | What It Does |
|-------|-------------|
| `/styleseed flow` | Design user flows (progressive disclosure, information pyramid) |
| `/styleseed audit` | Nielsen's 10 usability heuristics evaluation |
| `/styleseed copy` | Generate UX microcopy (buttons, errors, empty states, toasts) |
| `/styleseed feedback` | Add loading/success/error/empty states to any component |

### Optional repository-only learning extension

`/ss-learn` is not part of the single-skill core or the public `npx skills add` path. Its source lives
under `extensions/learning/` for security development and local contract testing. It records a generalized lesson only after a
person asks for capture, then requires separate caller attestations before acceptance and before
preparing a share package. Known high-risk identity patterns are blocked; this is a guardrail, not
an anonymization guarantee; review the exact package before exposure. Source code, prompts,
screenshots, URLs, brand tokens, and arbitrary extra fields are rejected. The prepared package
stays local and untransmitted. The extension source includes a development-only bridge, but it must
remain disabled until a host-owned proof adapter is verified. If it is ever enabled, one exact approved
package would become visible to the connected client/model after a separate one-time grant. Neither the
CLI nor the bridge uploads to a registry or changes core rules automatically.

### Codex plugin package

The repository now includes a repository development `.codex-plugin/plugin.json` package boundary
for local testing alongside the same core skill. The implemented default/core install contains
neither `ss-learn` nor a learning MCP. Public directory release is not verified. `npx skills add
bitjaru/styleseed` remains the portable released installation path today.

### Example Workflow

```bash
/styleseed setup                    # Draw one small screen, ask once, write the lock
/styleseed page Dashboard           # Scaffold main page
/styleseed copy "dashboard"         # Generate all microcopy
/styleseed feedback src/Dashboard   # Add loading/error states
/styleseed audit src/Dashboard      # Check UX quality
/styleseed lint src/Dashboard       # Quick violation scan
/styleseed review src/Dashboard     # Deep design compliance check
/styleseed update                   # Pull latest engine updates
```

### Example Prompts

**New project:**
```
Refer to https://github.com/bitjaru/styleseed — read engine/CLAUDE.md 
and engine/DESIGN-LANGUAGE.md. Use skins/stripe/theme.css for colors.
Build a SaaS dashboard with revenue, users, and activity.
```

**Add a page (engine already in project):**
```
Follow CLAUDE.md and DESIGN-LANGUAGE.md rules.
Create a settings page with profile, notifications, and danger zone.
Run /styleseed review when done.
```

**Improve existing page:**
```
Refactor src/Dashboard.tsx to follow DESIGN-LANGUAGE.md.
Check visual rhythm (rule 61) and KPI variation (rule 62).
```

**Update engine:**
```
/styleseed update
```

## Tech Stack

React 18 · TypeScript · Tailwind CSS v4 · Radix UI · Vite 6 · Lucide Icons · CVA

## StyleSeed vs. the alternatives

| | StyleSeed | shadcn/ui | Tailwind UI | Material UI | Generic AI output |
|---|---|---|---|---|---|
| Components | ✅ 48 | ✅ 50+ | ✅ | ✅ | ❌ |
| Design **judgment** (when to use what) | ✅ 74 rules | ❌ | ❌ | Partial | ❌ |
| Claude Code / Cursor integration | ✅ 1 skill | ❌ | ❌ | ❌ | — |
| Brand skins (Toss, Stripe, Linear...) | ✅ | ❌ | ❌ | ❌ | ❌ |
| Price | Free (MIT) | Free | $299+ | Free | — |
| Works *with* AI coding tools | ✅ | Indirect | Indirect | Indirect | — |

**TL;DR:** component libraries supply implementation material. StyleSeed adds recorded design
decisions and workflows for applying and checking them. Its goal is repeatable expert judgment,
not replacing the designer or the project's component library.

## FAQ

**Q: Why does Claude Code / Cursor generate ugly UI?**
Because LLMs optimize for functional correctness, not visual refinement. They'll pick `#000` for text, `py-4` for spacing, `text-xl` for everything — all technically valid, all amateur. StyleSeed gives them the rules professional designers use.

**Q: Is this a shadcn/ui replacement?**
No — it's built *on top of* shadcn/ui patterns. StyleSeed components use the same Radix primitives and CVA conventions. Think of it as shadcn/ui + design judgment + AI-tool integration.

**Q: Does it work with Cursor too?**
Yes. The 74 design rules live in a `.cursorrules` file and `CLAUDE.md`. Cursor reads them automatically.

**Q: How is this different from awesome-design-md?**
awesome-design-md gives you brand DESIGN.md files (what). StyleSeed gives you the engine that turns any brand into a working app (how). They pair well.

**Q: Can I use it for a non-fintech app?**
Yes. The engine is brand-agnostic. Pick any skin, swap the brand color, ship.

## Documentation

Full docs in the **[Wiki](../../wiki)** — design rules reference, composition recipes, chart guides, skills reference.
Where the project is headed: **[ROADMAP.md](ROADMAP.md)**.

## Field notes — the thinking behind the rules

Longer-form writing on why AI-built UI looks the way it does (and what actually fixed it):

- **[Why AI-Generated UIs Look 'Off' — and the One Principle That Fixes It](https://dev.to/kiwibreaksme/why-ai-generated-uis-look-off-and-the-one-principle-that-fixes-it-4j20)** — coherence, the "one value per axis" law, with copy-paste CSS. ([한국어판](https://dev.to/kiwibreaksme/aiga-mandeun-uiga-eodinga-eosaeghan-iyu-geurigo-geugeol-gocineun-han-gaji-weoncig-5e4p) — 3.5k+ reads)
- **[I catalogued every tell that makes a UI look AI-generated. My own tool kept failing the test.](https://dev.to/kiwibreaksme/i-catalogued-every-tell-that-makes-a-ui-look-ai-generated-my-own-tool-kept-failing-the-test-n52)** — the tells taxonomy + the 58/100 self-own.
- **[AI가 만든 UI, 보여주기 전에 채점시켜라](https://dev.to/kiwibreaksme/aiga-mandeun-ui-boyeojugi-jeone-caejeomsikyeora-geiteureul-mandeulgo-nae-raendingbuteo-ddeoleojin-iyagi-ea7)** *(KR)* — why rules alone failed and the enforced gate was the fix.
- **[Your Vibe-Coded App Looks Ugly. Here's What I Did About It.](https://dev.to/kiwibreaksme/your-vibe-coded-app-looks-ugly-heres-what-i-did-about-it-2nb4)** — the origin story.

## Contributing

StyleSeed is a **living judgment framework** — the rules aren't carved in stone. If you use it and
find a pattern that reliably makes UI better, teach it to everyone's AI by proposing it as a rule.

### ⭐ Propose a design rule (the heart of it)

A good rule is a **decision + the reason it works**, written so a model can apply it — not an opinion.

```markdown
**Decision:** Keep equivalent metrics comparable.
**Applies to:** Monitoring or comparison tasks.
**Allowed variation:** Repeated panels, aligned rows, or small multiples.
**Failure case:** Decorative chart changes make equivalent values harder to compare.
**Verify:** Check labels, units, scale, period, and the actual comparison task.
**Evidence:** Cite inspected examples and distinguish observation from hypotheses.
```

Open a **["Propose a design rule"](https://github.com/bitjaru/styleseed/issues/new?template=design_rule.yml)**
issue, or PR it into `engine/DESIGN-LANGUAGE.md` (visual/layout) or `engine/VISUAL-CRAFT.md` (craft &
coherence). The judgment compounds as the community adds to it.

### Create a New Skin

Just a `theme.css` + `skin.json`:
```bash
mkdir skins/your-brand
cp skins/toss/theme.css skins/your-brand/theme.css   # copy a skin as a starting point
# Change the --brand color and other values
```

### Improve the Engine

Better rules → better AI output: more specific design rules, new pattern components, accessibility
improvements, new AI skills.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full rule format and quality checklist.

## Updating

Already using StyleSeed? Check the exact rule/skill revision first:

```bash
# Claude Code: /styleseed update
# Codex: $styleseed update
```

`ss-update` compares the installed `engineRevision`, the revision recorded in
`.styleseed/manifest.json`, and the published revision. A matching semantic version alone is not
enough. Refresh through the original install channel, then re-resolve and inspect the bundle diff.

**Preserved by the update contract:** `STYLESEED.md`, app code, tokens, assets, customized
components, and project-owned `AGENTS.md` / `CLAUDE.md` / `.cursorrules`.

Full guide: [engine/UPDATE.md](engine/UPDATE.md)

**Get notified:** Click **Watch** → **Custom** → **Releases** on this repo.

## Sponsors

StyleSeed is free and MIT licensed. [GitHub Sponsors](https://github.com/sponsors/bitjaru) helps pay for maintenance and outside design review.

## License

[MIT](LICENSE)

## Acknowledgments

- Design language inspired by [Toss](https://toss.im)
- Components based on [shadcn/ui](https://ui.shadcn.com/)
- Brand skins sourced from [awesome-design-md](https://github.com/VoltAgent/awesome-design-md)
- UX principles from [Laws of UX](https://lawsofux.com/) and [Nielsen Norman Group](https://www.nngroup.com/)

### Update reminders and an optional freshness gate

After a one-time refresh, StyleSeed skills require a read-only revision check at the first
workflow of each project/task session. Outdated installs recommend `$styleseed update` (Claude:
`/styleseed update`), including changes that keep the same version number. Updates preserve project
design decisions; offline checks are reported as unknown. Old installed skills cannot receive
this instruction until updated once.

For CI/tasks that must use the current installed channel, run the installed
`ss-update/scripts/check-update.mjs --project-root . --require-current --json` before your build.
It exits 1 on outdated/unverifiable installs or any stale registry artifact; it never installs
anything. Pinned projects can keep diagnostic mode without `--require-current`. See the
[update preflight contract](engine/.claude/skills/styleseed/workflows/ss-update/references/update-preflight.md).
