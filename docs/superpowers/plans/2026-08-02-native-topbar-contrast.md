# Native Top Bar Contrast Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the fixed-light native Codex top-bar labels and action icons QQ blue, with pale-blue hover and selected states, without changing the current layout or native behavior.

**Architecture:** Target the semantic application top bar whose container directly owns `[role="menubar"]`; keep the change presentation-only and independent of generated CSS-module class names. Add source-level regression assertions to the existing renderer test so the foreground, SVG inheritance, interaction states, focus treatment, and selector isolation remain stable without adding renderer markup or JavaScript markers.

**Tech Stack:** CSS, JavaScript, Node.js 24 built-in test runner, PowerShell 5.1 runtime tests, existing CDP injector.

## Global Constraints

- Keep the existing positions, spacing, hit areas, control order, top-bar height, overflow behavior, and window drag regions.
- Use QQ blue `#245f91` for default menu text and action icons.
- Nested SVG elements inherit `currentColor`; do not introduce a global `svg` rule.
- Use `#dceeff` for hover with a `6px` corner radius.
- Use `#c7e3fa` for pressed, expanded, selected, or open states.
- Preserve an explicit blue keyboard-focus outline.
- Use muted blue-gray only for genuinely disabled controls.
- Scope every new rule to `html.codex-qq-skin[data-dream-shell="light"] :is(div, header):has(> [role="menubar"])`.
- Do not add, remove, reorder, clone, cover, or intercept native controls.
- Do not set `pointer-events`, alter accessible names or tab order, or introduce global button/foreground-token overrides.
- Do not change the injected Retro QQ toolbar, native window controls, left-aligned title penguin, sidebars, conversation content, editor, terminal, or dialogs.

---

### Task 1: Add the scoped native top-bar contrast contract

**Files:**
- Modify: `tests/renderer-inject.test.mjs:109-118`
- Modify: `assets/qq-skin.css:717-723`

**Interfaces:**
- Consumes: The semantic application top-bar container that directly owns `[role="menubar"]`, plus its native `button`, `[role="button"]`, and `[role="menuitem"]` descendants.
- Produces: A fixed-light-only CSS contract for application top-bar controls; no generated class dependency, JavaScript function, DOM marker, event handler, or exported interface.

- [ ] **Step 1: Add failing source-level regression assertions**

Insert the following assertions immediately after the existing native-header geometry assertion in `tests/renderer-inject.test.mjs`:

```js
const nativeTopBarScope = String.raw`html\.codex-qq-skin\[data-dream-shell="light"\]\s+:is\(\s*div\s*,\s*header\s*\):has\(\s*>\s*\[role="menubar"\]\s*\)`;
const nativeTopBarControls = String.raw`:is\(\s*button\s*,\s*\[role="button"\]\s*,\s*\[role="menuitem"\]\s*\)`;

assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}\\s*\\{[^}]*color:\\s*#245f91\\s*!important`),
  "Fixed-light native top-bar labels and controls must use QQ blue.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}\\s+:is\\(\\s*svg\\s*,\\s*svg\\s+\\*\\s*\\)\\s*\\{[^}]*color:\\s*inherit\\s*!important`),
  "Native top-bar SVG icons must inherit their control foreground.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}:not\\(:disabled\\):not\\(\\[aria-disabled="true"\\]\\):hover\\s*\\{[^}]*background:\\s*#dceeff\\s*!important[^}]*border-radius:\\s*6px`),
  "Enabled native top-bar controls must receive the selected pale-blue hover state.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}:is\\(\\s*:active\\s*,\\s*\\[aria-expanded="true"\\]\\s*,\\s*\\[aria-pressed="true"\\]\\s*,\\s*\\[data-state="open"\\]\\s*\\)\\s*\\{[^}]*background:\\s*#c7e3fa\\s*!important`),
  "Pressed, expanded, selected, and open top-bar controls must share the active pale-blue state.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}:focus-visible\\s*\\{[^}]*outline:\\s*2px\\s+solid\\s+#2e78b7\\s*!important[^}]*outline-offset:\\s*1px`),
  "Keyboard focus must remain visibly outlined in the native top bar.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}:is\\(\\s*:disabled\\s*,\\s*\\[aria-disabled="true"\\]\\s*\\)\\s*\\{[^}]*color:\\s*#7892aa\\s*!important`),
  "Only genuinely disabled native top-bar controls may use muted blue-gray.",
);
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```powershell
$qqNode = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
& $qqNode --test .\tests\renderer-inject.test.mjs
```

Expected: exit code `1`; the first new assertion reports that the fixed-light native top-bar QQ-blue rule is missing.

- [ ] **Step 3: Add the minimal scoped CSS implementation**

Append the following rules immediately after the existing native-header block in `assets/qq-skin.css`:

```css
html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  :is(button, [role="button"], [role="menuitem"]) {
  color: #245f91 !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  :is(button, [role="button"], [role="menuitem"]) :is(svg, svg *) {
  color: inherit !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  :is(button, [role="button"], [role="menuitem"]):not(:disabled):not([aria-disabled="true"]):hover {
  background: #dceeff !important;
  border-radius: 6px;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  :is(button, [role="button"], [role="menuitem"]):is(
    :active,
    [aria-expanded="true"],
    [aria-pressed="true"],
    [data-state="open"]
  ) {
  background: #c7e3fa !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  :is(button, [role="button"], [role="menuitem"]):focus-visible {
  outline: 2px solid #2e78b7 !important;
  outline-offset: 1px;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  :is(button, [role="button"], [role="menuitem"]):is(:disabled, [aria-disabled="true"]) {
  color: #7892aa !important;
}
```

Do not add `padding`, `margin`, `gap`, `width`, `height`, `position`, `display`, `pointer-events`, or z-index declarations. Do not change `assets/renderer-inject.js`; the semantic menubar ownership selector is sufficient and avoids a new lifecycle surface.

- [ ] **Step 4: Run focused and full automated verification**

Run:

```powershell
$qqNode = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
& $qqNode --test .\tests\renderer-inject.test.mjs
$testFiles = Get-ChildItem -LiteralPath .\tests -Filter *.test.mjs | Sort-Object Name | Select-Object -ExpandProperty FullName
& $qqNode --test @testFiles
$env:Path = (Split-Path -Parent $qqNode) + ";" + $env:Path
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\tests\run-tests.ps1
```

Expected: the focused renderer test passes; the full Node suite has `0` failures; the PowerShell suite exits `0` (its deliberate negative-path fixtures may print expected warnings).

- [ ] **Step 5: Hot-apply and inspect the live top bar without restarting Codex**

Use the recorded verified port/browser identity from `%LOCALAPPDATA%\CodexQQSkin\state.json`. Back up the installed `assets\qq-skin.css` under `%LOCALAPPDATA%\CodexQQSkin\engine-backups`, copy only the repository CSS to `%LOCALAPPDATA%\CodexQQSkin\engine\assets\qq-skin.css`, verify both SHA256 hashes match, and run the installed injector once using the recorded port and browser ID.

Manual acceptance checklist:

- File, Edit, Help, Search, Notifications, and equivalent localized controls are readable in `#245f91` at rest.
- Hovering an enabled control shows `#dceeff` with a 6px radius; pressing or opening it shows `#c7e3fa`.
- Tab focus shows a blue 2px outline and native click/menu/tooltip behavior still works.
- Control positions, spacing, hit areas, top-bar height, title penguin, native window controls, and drag regions do not move.
- Sidebar, task title/content, editor, terminal, dialogs, and the injected Retro QQ toolbar do not inherit this contract.
- At a narrow window width, native overflow behavior remains unchanged and no horizontal page overflow appears.

Capture the checked state as `logs/native-topbar-contrast.png`; keep it as an ignored local verification artifact unless the user explicitly asks to update README imagery.

- [ ] **Step 6: Commit the implementation**

```powershell
git add -- assets/qq-skin.css tests/renderer-inject.test.mjs docs/superpowers/plans/2026-08-02-native-topbar-contrast.md
git diff --cached --check
git commit -m "Improve native top bar contrast"
```

The commit contains the CSS contract, its regression assertions, and this plan correction reflecting the verified Codex 26.727 semantic top-bar structure.
