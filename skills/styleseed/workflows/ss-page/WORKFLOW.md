---
name: ss-page
description: Scaffold a new product page or screen from the compiled StyleSeed output grammar, surface adapter, brand recipe, and project lock.
argument-hint: "[page-name] [description]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

Before this workflow, follow the once-per-session [update preflight](../ss-update/references/update-preflight.md).


# Product Page Scaffolder
## Registry-first artifact boundary

When `.styleseed/project.json` and `.styleseed/artifacts/index.json` exist, resolve the requested artifact ID first, then read only `.styleseed/bundles/<artifact-id>.md` and `.styleseed/manifests/<artifact-id>.json`. Never fall back to the global legacy bundle for a registry project. Legacy projects may use `.styleseed/effective-rules.md` only when no registry exists.

## When NOT to use

- For a single composed pattern within an existing page → use `/ss-pattern`
- For multi-page navigation structure → use `/ss-flow` first
- For tweaking an existing page — edit the file directly

Create a new page: **$0**
Description: $ARGUMENTS

## Instructions

1. Resolve and read the active design method:
   - If either registry file exists, require a complete valid registry and resolve the selected
     artifact with `--artifact <id>`. Read `.styleseed/bundles/<id>.md` and
     `.styleseed/manifests/<id>.json`; never restart setup or use a legacy fallback on errors.
   - Only when neither registry file exists, resolve `STYLESEED.md` and read
     `.styleseed/effective-rules.md` and `.styleseed/manifest.json`. The resolver also writes
     `.styleseed/system.css`, which sets the sizes the bundle lists under "Sizes this project draws", and
     `.styleseed/palette.css`, the colour roles of a palette it generated, which have no value without it: import each
     once in the project's global stylesheet, with the other `@import` lines, as plain CSS, not inside `@layer` and not
     through `@import … layer(…)`; when the project has no global stylesheet yet, add the imports when the stylesheet
     is created.
   - For missing/stale outputs in this authorized build, resolve from the corresponding
     project-owned configuration and re-check without changing approved decisions.
   - `components/patterns/page-shell.tsx` for page layout
   - `components/patterns/top-bar.tsx` for header pattern
   - `components/patterns/bottom-nav.tsx` for navigation

2. Page structure template. Its imports exist only in a project that copied `engine/components`; elsewhere, write
   the parts the page needs, reading the variables the bundle lists under "Sizes this project draws":
```tsx
import { PageShell, PageContent } from "@/components/patterns/page-shell"
import { TopBar, TopBarAction } from "@/components/patterns/top-bar"
import { BottomNav } from "@/components/patterns/bottom-nav"

export default function PageName() {
  return (
    <PageShell recipe="enterprise-workbench">
      <TopBar
        logo={/* logo or page title */}
        subtitle={/* optional subtitle */}
        actions={/* optional action buttons */}
      />
      <PageContent>
        {/* Compose the grammar's focal point and recipe-fit sections */}
      </PageContent>
      <BottomNav items={[/* nav items */]} activeIndex={0} />
    </PageShell>
  )
}
```

3. Apply the selected adapter and recipe:
   - When the document holds one artifact, set `data-styleseed-recipe="<id>"` on the document
     root (`<html>`), so content rendered into `body` (dialogs, sheets, popovers, select menus)
     takes the recipe too. When a document holds several artifacts, set
     `recipe="<manifest selection.recipe>"` on `PageShell`, or `data-styleseed-recipe="<id>"` on a
     custom artifact root; the engine scopes spacing per artifact root the same way.
   - Use the lock's viewports and the adapter's responsive contract. Do not assume 430px mobile.
   - Use `ss-page-padding`, `ss-page-gutter`, `ss-pattern-stack`, `ss-pattern-surface`,
     `ss-pattern-inset`, `ss-pattern-control`, `ss-pattern-field` (on an input, a select
     trigger, or a textarea), and `ss-pattern-icon` where bundled patterns fit.
   - Select components by recipe: aligned panels/rows for workbenches, flat steps for public
     service, reading flow for editorial, focused canvas/tool groups for creative tools, and
     soft grouping only when the recipe calls for it.
   - A page may contain cards, panels, rules, whitespace, rows, tables, or a canvas. Never force
     every content block into a card.

4. Use semantic tokens for all colors — never hardcode hex values.

5. Compose the page from existing components (ui/ and patterns/) wherever possible.

6. Safe area: include `env(safe-area-inset-*)` padding for modern devices.

7. **Post-generation verification (MANDATORY):**
   Run `/ss-score` then `/ss-verify`. Confirm:
   - [ ] The first viewport exposes the grammar's task, reading promise, or coordinated comparison regions
   - [ ] Containment, geometry, controls, collections, density, and navigation fit the recipe
   - [ ] The next action is clear within each decision region; color roles are stable
   - [ ] No hardcoded hex values (all semantic tokens)
   - [ ] Equivalent information keeps equivalent presentation; variation follows priority or meaning
   - [ ] Spacing uses one repeatable recipe-fit rhythm; section counts and chart types are not quotas
   - [ ] Touch targets ≥ 44px on touch surfaces; pointer-first desktop controls follow the
         approved adapter/component contract, which may allow 36–40px
   Follow the bounded build gate loops. Report actual results and remaining failures even when
   a gate does not pass; never replace approved decisions or claim acceptance to end the loop.
