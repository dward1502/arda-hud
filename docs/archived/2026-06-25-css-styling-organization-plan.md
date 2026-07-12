# ARDA HUD CSS and Styling Organization Plan

> **For Hermes:** Use the ARDA HUD development workflow if implementing this plan. This is a CSS structure refactor, not a redesign. Keep each batch move-only, verify build output after every batch, and do not change component behavior or visuals intentionally.

**Goal:** Split the populated `src/styles/` tree into a navigable style system and finish populating/verifying `src/index.css` as the single Vite/Tailwind entrypoint. The original phase baseline used `6557` lines because the split had not yet occurred; the current split-leftover `src/index.css` is smaller, and the already-created `src/styles/*` files should be audited and normalized against the plan’s intended ownership map.

**Architecture:** Keep `src/index.css` as the single Vite/Tailwind entrypoint imported by `src/main.tsx`. Import rules from `src/styles/**` in deterministic order. Use the existing `src/styles/` scaffold; do not invent an unrelated style architecture.

**Tech Stack:** Vite, React, Tailwind v4 CSS entry (`@import "tailwindcss"`), plain CSS, existing `src/styles/tokens/nightcity.tokens.ts`.

---


---

## Guardrails

- Do not redesign the HUD visual language in this pass.
- Do not rename CSS classes unless the same batch updates all TSX call sites and verifies the result.
- Do not move styles into CSS modules broadly. Leave `LearningLoopSurface.module.css` as-is unless a later component-level plan targets it.
- Do not delete rules during the first pass. Move first, deduplicate only after build and visual smoke are stable.
- Keep `src/index.css` as the only CSS imported by `src/main.tsx`.
- Preserve Tailwind directives and import ordering. If import order breaks Tailwind processing, stop and repair the entrypoint before continuing.
- Do not create a parallel theme/token system until the existing `:root` CSS variables and `nightcity.tokens.ts` relationship is documented.

---

## Target structure

Create this structure gradually:

```text
src/styles/
  README.md
  INDEX.md
  foundation/
    tokens.css
    themes.css
    keyframes.css
    base.css
    utilities.css
  layout/
    app-shell.css
    panels.css
    workspace.css
  components/
    cards.css
    controls.css
    modules.css
    data-display.css
    media-library.css
    hermes-dashboard.css
    service-surfaces.css
  scene/
    scene-stage.css
    boardroom.css
    workstations.css
    world.css
    hud-instruments.css
    terminal-surfaces.css
  adapters/
    fleet.css
```

Keep `src/index.css` as:

```css
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');
@import "tailwindcss";

@source "./**/*.{ts,tsx,html}";

@import "./styles/foundation/base.css";
@import "./styles/foundation/tokens.css";
@import "./styles/foundation/themes.css";
@import "./styles/foundation/keyframes.css";
@import "./styles/foundation/utilities.css";
@import "./styles/layout/app-shell.css";
@import "./styles/layout/panels.css";
@import "./styles/layout/workspace.css";
@import "./styles/components/cards.css";
@import "./styles/components/controls.css";
@import "./styles/components/modules.css";
@import "./styles/components/data-display.css";
@import "./styles/components/media-library.css";
@import "./styles/components/hermes-dashboard.css";
@import "./styles/components/service-surfaces.css";
@import "./styles/scene/scene-stage.css";
@import "./styles/scene/boardroom.css";
@import "./styles/scene/workstations.css";
@import "./styles/scene/world.css";
@import "./styles/scene/hud-instruments.css";
@import "./styles/scene/terminal-surfaces.css";
@import "./styles/adapters/fleet.css";
```

If Vite/Tailwind rejects `@source` before later imports, move `@source` after all imports and re-run `npm run build`. The accepted order should be recorded in `src/styles/README.md`.

---

## Phase 0 — baseline and CSS inventory

**Objective:** Capture the current state before moving any rules.

**Commands:**

```bash
cd /var/home/mythos/Eregion/Arda-HUD
git status --short
wc -l src/index.css
find src -maxdepth 4 -type f \( -name '*.css' -o -name '*.module.css' -o -name '*.scss' \) | sort
npm run build
npm test -- --run
```

**Create:**
- `docs/style-index-before.md`

**Suggested inventory command:**

```bash
python - <<'PY' > docs/style-index-before.md
from pathlib import Path
import re
p = Path('src/index.css')
text = p.read_text()
print('# ARDA HUD CSS Selector Index Before Split')
print()
print(f'File: `{p}`')
print(f'Lines: {len(text.splitlines())}')
print()
for i, line in enumerate(text.splitlines(), 1):
    s = line.strip()
    if s.startswith('@keyframes') or s.startswith('@media') or s.startswith(':root') or re.match(r'^[.#][A-Za-z0-9_-]+', s):
        print(f'- line {i}: `{s[:120]}`')
PY
```

**Exit criteria:**
- Baseline build/test pass.
- Selector inventory exists.
- No CSS files have been moved yet.

**Verify `src/index.css` current import state:**
- Count commented-out `@import` lines.
- Keep commented-out scene imports until the target files are populated to match the selector groups in Phase 5-6.

**Verification:**

```bash
git status --short
find src/styles -maxdepth 3 -type f \( -name '*.css' -o -name '*.md' \) | sort
npm run build
npm test -- --run
```

**Exit criteria:**
- All scaffold files are present.
- `src/styles/README.md` and `src/styles/INDEX.md` describe the real tree.
- Build/test pass with no CSS behavior change.

**Note:** Keep any commented-out scene imports in `src/index.css` through Phase 4; uncomment only after Phase 5/6 target files are populated.

---

## Phase 2 — reconcile foundation rules

**Objective:** Ensure foundation variables, keyframes, themes, base, and utility styles are fully contained in `src/styles/foundation/**`. Some rules may already be in destination files; this phase reconciles duplicates and removes copied/empty rules from `src/index.css`.


**Move from `src/index.css`:**
- Lines near 1-41: root tokens into `src/styles/foundation/tokens.css`
- Lines near 43-156: keyframes and animation utility classes into `src/styles/foundation/keyframes.css`
- Lines near 158-210: `:root[data-theme=...]` blocks into `src/styles/foundation/themes.css`
- Base reset/body/root rules into `src/styles/foundation/base.css`
- Generic one-off utilities such as glow/accent/text utility classes into `src/styles/foundation/utilities.css`

**Update `src/index.css`:**
- Keep font import, Tailwind import, `@source`, and imports of the new foundation files.

**Verification:**

```bash
npm run build
npm test -- --run src/test/setup.smoke.test.ts
git diff --check -- src/index.css src/styles/foundation
```

**Exit criteria:**
- Build passes.
- `src/styles/foundation/tokens.css` is non-empty and is the authoritative owner for root token rules.
- `src/styles/foundation/keyframes.css` is non-empty and is the authoritative owner for keyframes.
- `src/styles/foundation/themes.css` is non-empty and is the authoritative owner for `:root[data-theme=...]`.
- `src/styles/foundation/base.css` is non-empty and is the authoritative owner for body/root/base rules.
- `src/styles/foundation/utilities.css` is non-empty and is the authoritative owner for generic utilities.
- Before moving/removing, inspect the destination file; avoid creating intentionally empty files.
- If a destination file already contains the correct rules, remove the duplicate source from `src/index.css`.
- No component/scene selectors moved yet.

---

## Phase 3 — reconcile layout rules

**Objective:** Ensure layout styles are fully contained in `src/styles/layout/**`. These files are already scaffolded and may have content; this phase reconciles and cleans up empty or duplicate rules. Stopping here after Phase 3 means Phases 3-6 are incomplete.

**Owner mapping:**
- `src/styles/layout/app-shell.css`: `.arda-app*`, `.arda-header*`, `.theme-switcher*`, `.view-mode-switcher*`, `.window-control*`
- `src/styles/layout/panels.css`: `.module-grid*`, `.panel*`, `.lower-traffic*`
- `src/styles/layout/workspace.css`: `.panel-workspace*`, `.layout-manager*`, `.arda-layout*`, `.workstation-dock*`

**Reconciliation rule:** If a destination already has the intended rules, remove that block from `src/index.css`; do not create or keep intentionally empty files.

**Verification:**

```bash
npm run build
npm test -- --run src/components/arda/modules/SectionFocusModule.test.tsx src/components/arda/modules/DataFreshnessBadge.test.tsx
git diff --check -- src/index.css src/styles/layout
```

**Visual smoke:**
- Browser/Tauri should still show header, theme switcher, module panels, and workspace frame.

**Stopping point check:** After this phase, `src/index.css` should no longer contain the layout owner blocks above. If still incomplete, continue in the next batch rather than claiming done.

**Plain-undo fallback:** If any of these blocks is misclassified or caused unintended visual change, revert that exact moved block in `src/index.css` with a narrow targeted patch, restore the build, then retry ownership placement.

---

## Phase 4 — reconcile component rules

**Objective:** Ensure component styles are fully contained in `src/styles/components/**`. These files are already scaffolded and may have content; this phase reconciles and cleans up empty or duplicate rules.

**Owner mapping:**
- `src/styles/components/cards.css`: `.module-card*`, `.metric-pill*`, `.source-coverage-badge*`, `.source-provenance*`
- `src/styles/components/controls.css`: buttons, refresh affordances, config tabs/selectors, command/action controls not specific to terminal rendering
- `src/styles/components/modules.css`: `.section-focus*`, `.systems-module*`, `.operating-surface*`, `.review-gate*`, `.task-list-viewer*`, `.config-*`
- `src/styles/components/data-display.css`: `.path-list*`, `.lane-route*`, `.fitness-card*`, `.line-list*`, status chips/KPI/list rows that are not scene-specific
- `src/styles/components/media-library.css`: `.media-library*`
- `src/styles/components/hermes-dashboard.css`: `.hermes-dashboard*`
- `src/styles/components/service-surfaces.css`: `.service-surface*`

**Reconciliation rule:** If a destination already has the intended rules, remove the duplicate source block from `src/index.css`; do not leave intentionally empty files for wiped owners.

**Verification:**

```bash
npm run build
npm test -- --run \
  src/components/arda/modules/OperatingSurfacePlanModule.test.tsx \
  src/components/arda/modules/ReviewGateWorkstation.test.tsx \
  src/components/arda/modules/HermesDashboardModule.test.tsx \
  src/lib/mediaLibrarySurface.test.ts
git diff --check -- src/index.css src/styles/components
```

**Stopping point check:** After this phase, `src/index.css` should no longer contain the component owner blocks above. If still incomplete, continue in the next batch rather than claiming done.

**Move to `src/styles/layout/app-shell.css`:**
- `.arda-app*`
- `.arda-header*`
- `.theme-switcher*`
- `.view-mode-switcher*`
- `.window-control*`

**Move to `src/styles/layout/panels.css`:**
- `.module-grid*`
- `.module-card*` if kept as general panel/card shell, otherwise use `components/cards.css`
- `.panel*`
- `.lower-traffic*`

**Move to `src/styles/layout/workspace.css`:**
- `.panel-workspace*`
- `.layout-manager*`
- `.arda-layout*`
- `.workstation-dock*` only if it is shell/dock styling rather than scene styling

**Verification:**

```bash
npm run build
npm test -- --run src/components/arda/modules/SectionFocusModule.test.tsx src/components/arda/modules/DataFreshnessBadge.test.tsx
git diff --check -- src/index.css src/styles/layout
```

**Visual smoke:**
- Browser/Tauri should still show header, theme switcher, module panels, and workspace frame.

---

## Phase 4 — split reusable component rules

**Objective:** Move module/card/control/data-display styling into reusable CSS files.

**Move to `src/styles/components/cards.css`:**
- `.module-card*`
- `.metric-pill*`
- `.source-coverage-badge*`
- `.source-provenance*`

**Move to `src/styles/components/controls.css`:**
- buttons
- refresh affordances
- config tabs/selectors
- command/action controls not specific to terminal rendering

**Move to `src/styles/components/modules.css`:**
- `.section-focus*`
- `.systems-module*`
- `.operating-surface*`
- `.arda-command-console*` if not terminal-specific
- `.review-gate*`
- `.task-list-viewer*`
- `.config-*`

**Move to `src/styles/components/data-display.css`:**
- `.path-list*`
- `.lane-route*`
- `.fitness-card*`
- `.line-list*`
- status chips/KPI/list rows that are not scene-specific

**Move to component-specific files:**
- `media-library.css`: `.media-library*`
- `hermes-dashboard.css`: `.hermes-dashboard*`
- `service-surfaces.css`: `.service-surface*`

**Verification:**

```bash
npm run build
npm test -- --run \
  src/components/arda/modules/OperatingSurfacePlanModule.test.tsx \
  src/components/arda/modules/ReviewGateWorkstation.test.tsx \
  src/components/arda/modules/HermesDashboardModule.test.tsx \
  src/lib/mediaLibrarySurface.test.ts
git diff --check -- src/index.css src/styles/components
```

---

## Phase 5 — reconcile scene and boardroom rules

**Objective:** Ensure scene styles are fully contained in `src/styles/scene/**`. These files are already scaffolded and some have content; this phase reconciles owners, populates empty files, and removes duplicate rules from `src/index.css`. After this phase, enable all planned scene `@import` lines in `src/index.css`; commented imports should become active imports.

**Owner mapping:**
- `src/styles/scene/scene-stage.css`: `.scene-stage*`, `.scene-backdrop*`, `.signal-field*`, `.scene-transition*`
- `src/styles/scene/boardroom.css`: `.boardroom-scene*`, `.boardroom-console*`, `.boardroom-support-deck*`, `.boardroom-surface-preview*`
- `src/styles/scene/workstations.css`: `.scene-workstation*`, `.scene-runtime-workstation-layer*`, `.scene-runtime-card*`, `.scene-anchor-label*`
- `src/styles/scene/world.css`: `.world-hero*`, `.world-avatar*`, `.world-terminals*`, `.world-district-presence-cue*`, `.scene` group styles not already owned by `scene-stage.css`
- `src/styles/scene/hud-instruments.css`: `.hud-instrument*`, control icon/instrument visualizer rules
- `src/styles/scene/terminal-surfaces.css`: `.world-terminal-preview*`, `.command-core-terminal*`, `.hermes-desk-terminal*`

**Reconciliation rule:** If a destination already has the intended rules, remove the duplicate source block from `src/index.css`; do not leave intentionally empty files for wiped owners.

**Update `src/index.css`:** Enable the previously commented-out scene imports once their destination files are populated and verified: `scene/workstations.css`, `scene/terminal-surfaces.css`.

**Verification:**

```bash
npm run build
npm test -- --run \
  src/scene/boardroom/boardroomSpatialLayout.test.ts \
  src/scene/boardroom/boardroomVisualRefinement.test.ts \
  src/scene/systems/presenceState.test.ts \
  src/scene/world/worldDistrictPresentation.test.ts \
  src/scene/world/worldTerminalSurfacePreviewModel.test.ts
git diff --check -- src/index.css src/styles/scene
```

**Visual smoke:**
- Boardroom monitor surfaces still render.
- World view still renders.
- Terminal previews still use their expected palette.

**Stopping point check:** After this phase, `src/index.css` should no longer contain the scene owner blocks above, and `src/index.css` imports should include all scene files without comments. If still incomplete, continue in the next batch rather than claiming done.

**Plain-undo fallback:** If any of these blocks is misclassified or caused unintended visual change, revert that exact moved block in `src/index.css` with a narrow targeted patch, restore the build, then retry ownership placement.

**Optional regional/locale branch:** If your implementation path includes locale-specific behavior, append optional locale/section branches after Phase 5. This is not a rename task; treat only the checked-out branch as actionable.

---

## Phase 6 — reconcile adapter/proof styles

**Objective:** Ensure adapter styles are fully contained in `src/styles/adapters/**`. This file is already scaffolded and may have content; this phase reconciles owners and removes duplicate rules from `src/index.css`.

**Owner mapping:**
- `src/styles/adapters/fleet.css`: `.fleet-preview-surface*`, `.fleet-focused-view*`

**Reconciliation rule:** If a destination already has the intended rules, remove the duplicate source block from `src/index.css`; do not leave intentionally empty files for wiped owners.

**Verification:**

```bash
npm run build
npm test -- --run \
  src/scene/workstations/viewModels.test.ts \
  src/scene/workstations/adapters/annunimasAdapter.test.ts \
  src/workstations/adapters/genericControlSystemAdapter.test.ts
git diff --check -- src/index.css src/styles/adapters
```

**Stopping point check:** After this phase, `src/index.css` should no longer contain the adapter owner block above. If still incomplete, continue in the next batch rather than claiming done.

---

## Phase 7 — deduplicate and normalize comments

**Objective:** Clean up only after move-only split is stable.

**Tasks:**
1. Search for duplicate selectors:

```bash
python - <<'PY'
from pathlib import Path
import re
seen = {}
for p in sorted(Path('src/styles').rglob('*.css')):
    for i, line in enumerate(p.read_text().splitlines(), 1):
        s = line.strip()
        m = re.match(r'([^{}]+)\s*\{', s)
        if not m or s.startswith('@'):
            continue
        selector = m.group(1).strip()
        seen.setdefault(selector, []).append(f'{p}:{i}')
for selector, locs in sorted(seen.items()):
    if len(locs) > 1:
        print(selector, '=>', ', '.join(locs))
PY
```

2. Keep duplicates only when they are intentional state modifiers or media overrides.
3. Add file headers naming the ownership domain.
4. Update `src/styles/README.md` with:
   - import order
   - file ownership map
   - rules for adding new styles
   - verification commands

**Verification:**

```bash
npm run build
npm test -- --run
git diff --check -- src/index.css src/styles
```

---

## Phase 8 — create post-cleanup style index

**Objective:** Give future agents a current map of styling ownership.

**Create:**
- `docs/style-tree-index.md`

**Command:**

```bash
cd /var/home/mythos/Eregion/Arda-HUD
{
  echo "# ARDA HUD Style Tree Index"
  echo
  echo "Generated: $(date -Iseconds)"
  echo
  echo "## CSS files"
  echo '```'
  find src -maxdepth 5 -type f \( -name '*.css' -o -name '*.module.css' \) \
    | sort \
    | while read -r file; do printf '%6s  %s\n' "$(wc -l < "$file")" "$file"; done
  echo '```'
  echo
  echo "## CSS imports"
  echo '```'
  grep -R "import .*\.css\|@import" -n src vite.config.ts package.json 2>/dev/null | sed -n '1,240p'
  echo '```'
  echo
  echo "## Large CSS files"
  echo '```'
  find src -maxdepth 5 -type f \( -name '*.css' -o -name '*.module.css' \) \
    | sort \
    | while read -r file; do lines=$(wc -l < "$file"); [ "$lines" -gt 700 ] && printf '%6s  %s\n' "$lines" "$file"; done
  echo '```'
} > docs/style-tree-index.md
```

**Exit criteria:**
- `src/index.css` is only the entry/import file plus any unavoidable global directives.
- No individual CSS file is unexpectedly huge. If one remains over ~700 lines, it has a documented reason.
- `docs/style-tree-index.md` reflects the new structure.

---

## Final verification gate

Run all of these before declaring the CSS organization complete:

```bash
cd /var/home/mythos/Eregion/Arda-HUD
npx tsc --noEmit
npm test -- --run
npm run build
git diff --check
```

Optional visual check:

```bash
npm run dev -- --host 0.0.0.0
```

For Tauri visual parity, use the repo's stable command only after build/test are green:

```bash
npm run tauri:dev:stable
```

---

## Acceptance criteria

- `src/index.css` is reduced from a 6557-line monolith to a small entrypoint/import manifest.
- Styles are organized by foundation, layout, reusable components, scene, and adapter-specific domains.
- `src/styles/README.md` and `src/styles/INDEX.md` accurately document the structure.
- `docs/style-tree-index.md` exists after cleanup.
- No visual redesign is mixed into the structural split.
- `npx tsc --noEmit` passes.
- `npm test -- --run` passes.
- `npm run build` passes.
- `git diff --check` passes.

---

## Suggested commit sequence

1. `docs: add ARDA HUD CSS organization plan`
2. `chore(styles): scaffold CSS ownership directories`
3. `refactor(styles): extract foundation styles from index`
4. `refactor(styles): extract layout and panel styles`
5. `refactor(styles): extract component styles`
6. `refactor(styles): extract scene and boardroom styles`
7. `refactor(styles): extract adapter-specific styles`
8. `docs(styles): add style tree index`
