# Native Top Bar Contrast Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the fixed-light native Codex application menu readable and move the existing search/notification utility group just far enough right to prevent overlap, without changing native behavior or DOM order.

**Architecture:** Target only direct `[role="menubar"] > [role="menuitem"]` controls for contrast, leaving sibling navigation controls untouched. During the existing route/layout synchronization pass, identify the separate utility group from live aligned button rectangles, calculate `max(0, menuRight + 8 - utilityLeft)`, and expose that measured offset through one renderer-managed marker and CSS variable; clear the marker whenever the target changes or the translated group cannot fit.

**Tech Stack:** CSS, JavaScript, Node.js 24 built-in test runner, PowerShell 5.1 runtime tests, existing CDP injector.

## Global Constraints

- Preserve control sizes, hit areas, DOM order, top-bar height, and window drag regions.
- Preserve the visual order `Codex | File | Edit | View | Help | Search | Notifications`.
- Use QQ blue `#245f91` for default menu text and preserve the existing readable native treatment of search and notification icons.
- Nested SVG elements inherit `currentColor`; do not introduce a global `svg` rule.
- Use `#dceeff` for hover with a `6px` corner radius.
- Use `#c7e3fa` for pressed, expanded, selected, or open states.
- Preserve an explicit blue keyboard-focus outline.
- Use muted blue-gray only for genuinely disabled controls.
- Scope every new rule to direct application-menu items under `html.codex-qq-skin[data-dream-shell="light"] :is(div, header):has(> [role="menubar"])`.
- Preserve the native foreground and visibility of sibling navigation and utility buttons; do not recolor every button in the top-bar container.
- Move only the shared search/notification utility group, by the measured collision distance plus an `8px` gap.
- Apply the utility offset only when the translated group remains at least `8px` inside the viewport; otherwise clear it and preserve native overflow behavior.
- Do not add, remove, reorder in the DOM, clone, cover, or intercept native controls.
- Do not set `pointer-events`, alter accessible names or tab order, or introduce global button/foreground-token overrides.
- Do not change the injected Retro QQ toolbar, native window controls, left-aligned title penguin, sidebars, conversation content, editor, terminal, or dialogs.

---

### Task 1: Add the scoped native top-bar contrast contract

**Files:**
- Modify: `tests/renderer-inject.test.mjs:109-118`
- Modify: `assets/qq-skin.css:717-723`

**Interfaces:**
- Consumes: The semantic application top-bar container that directly owns `[role="menubar"]`, plus the menubar's direct `[role="menuitem"]` children.
- Produces: A fixed-light-only CSS contract for application-menu items that leaves sibling navigation and utility controls untouched; no generated class dependency, JavaScript function, DOM marker, event handler, or exported interface.

- [ ] **Step 1: Add failing source-level regression assertions**

Insert the following assertions immediately after the existing native-header geometry assertion in `tests/renderer-inject.test.mjs`:

```js
const nativeTopBarScope = String.raw`html\.codex-qq-skin\[data-dream-shell="light"\]\s+:is\(\s*div\s*,\s*header\s*\):has\(\s*>\s*\[role="menubar"\]\s*\)`;
const nativeTopBarControls = String.raw`>\s*\[role="menubar"\]\s*>\s*\[role="menuitem"\]`;

assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}\\s*\\{[^}]*color:\\s*#245f91\\s*!important`),
  "Fixed-light application menu items must use QQ blue without recoloring sibling navigation controls.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}\\s+:is\\(\\s*svg\\s*,\\s*svg\\s+\\*\\s*\\)\\s*\\{[^}]*color:\\s*inherit\\s*!important`),
  "Application-menu SVG icons must inherit their menu-item foreground.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}:not\\(:disabled\\):not\\(\\[aria-disabled="true"\\]\\):hover\\s*\\{[^}]*background:\\s*#dceeff\\s*!important[^}]*border-radius:\\s*6px`),
  "Enabled application-menu items must receive the selected pale-blue hover state.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}:is\\(\\s*:active\\s*,\\s*\\[aria-expanded="true"\\]\\s*,\\s*\\[aria-pressed="true"\\]\\s*,\\s*\\[data-state="open"\\]\\s*\\)\\s*\\{[^}]*background:\\s*#c7e3fa\\s*!important`),
  "Pressed, expanded, selected, and open application-menu items must share the active pale-blue state.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}:focus-visible\\s*\\{[^}]*outline:\\s*2px\\s+solid\\s+#2e78b7\\s*!important[^}]*outline-offset:\\s*1px`),
  "Keyboard focus must remain visibly outlined on application-menu items.",
);
assert.match(
  css,
  new RegExp(`${nativeTopBarScope}\\s+${nativeTopBarControls}:is\\(\\s*:disabled\\s*,\\s*\\[aria-disabled="true"\\]\\s*\\)\\s*\\{[^}]*color:\\s*#7892aa\\s*!important`),
  "Only genuinely disabled application-menu items may use muted blue-gray.",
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
  > [role="menubar"] > [role="menuitem"] {
  color: #245f91 !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  > [role="menubar"] > [role="menuitem"] :is(svg, svg *) {
  color: inherit !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  > [role="menubar"] > [role="menuitem"]:not(:disabled):not([aria-disabled="true"]):hover {
  background: #dceeff !important;
  border-radius: 6px;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  > [role="menubar"] > [role="menuitem"]:is(
    :active,
    [aria-expanded="true"],
    [aria-pressed="true"],
    [data-state="open"]
  ) {
  background: #c7e3fa !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  > [role="menubar"] > [role="menuitem"]:focus-visible {
  outline: 2px solid #2e78b7 !important;
  outline-offset: 1px;
}

html.codex-qq-skin[data-dream-shell="light"]
  :is(div, header):has(> [role="menubar"])
  > [role="menubar"] > [role="menuitem"]:is(:disabled, [aria-disabled="true"]) {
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
- Hide Sidebar, Back, and Forward retain their native low-contrast foreground; only the shared search/notification group may translate.
- Sidebar, task title/content, editor, terminal, dialogs, and the injected Retro QQ toolbar do not inherit this contract.
- At a narrow window width, native overflow behavior remains unchanged and no horizontal page overflow appears.

Capture the checked state as `logs/native-topbar-contrast.png`; keep it as an ignored local verification artifact unless the user explicitly asks to update README imagery.

- [ ] **Step 6: Commit the implementation**

```powershell
git add -- assets/qq-skin.css tests/renderer-inject.test.mjs
git diff --cached --check
git commit -m "Narrow native top bar contrast scope"
```

The commit contains only the menu-item CSS contract and its regression assertions.

---

### Task 2: Move the colliding utility group after the application menu

**Files:**
- Modify: `tests/renderer-inject.test.mjs:150-165`
- Modify: `assets/renderer-inject.js:4-15`
- Modify: `assets/renderer-inject.js:680-700`
- Modify: `assets/renderer-inject.js:860-885`
- Modify: `assets/renderer-inject.js:1025-1045`
- Modify: `assets/qq-skin.css:760-770`

**Interfaces:**
- Consumes: Visible direct menu items under `[role="menubar"]`, visible `button[aria-label]` rectangles aligned with that menubar, `window.innerWidth`, and the existing route/layout synchronization pass.
- Produces: `syncNativeTopbarUtilities(): void`, marker class `.qq-skin-native-topbar-utilities`, and inline CSS variable `--qq-skin-topbar-utility-offset` containing a whole-pixel CSS length.

- [ ] **Step 1: Add failing renderer and CSS lifecycle assertions**

Insert these assertions after the menu contrast assertions in `tests/renderer-inject.test.mjs`:

```js
assert.match(
  template,
  /const TOPBAR_UTILITY_CLASS\s*=\s*"qq-skin-native-topbar-utilities"/,
  "The renderer must expose a stable marker for the measured top-bar utility group.",
);
assert.match(
  template,
  /const TOPBAR_UTILITY_OFFSET\s*=\s*"--qq-skin-topbar-utility-offset"/,
  "The renderer must expose one CSS variable for the measured utility offset.",
);
assert.match(
  template,
  /const syncNativeTopbarUtilities\s*=\s*\(\)\s*=>[\s\S]*?menuRight\s*\+\s*8\s*-\s*utilityBox\.left[\s\S]*?utilityBox\.right\s*\+\s*offset\s*<=\s*window\.innerWidth\s*-\s*8/,
  "Utility positioning must use live rectangles, an 8px menu gap, and an 8px viewport safety edge.",
);
assert.match(
  template,
  /syncRouteState[\s\S]*?syncNativeTopbarUtilities\(\)/,
  "Route synchronization must refresh the utility collision measurement.",
);
assert.match(
  template,
  /cleanup\s*=\s*\(\)\s*=>[\s\S]*?clearNativeTopbarUtilities\(\)/,
  "Cleanup must remove the utility marker and offset variable.",
);
assert.match(
  css,
  /\.qq-skin-native-topbar-utilities\s*\{[^}]*translate:\s*var\(--qq-skin-topbar-utility-offset,\s*0px\)\s+0/,
  "The measured utility group must consume the renderer-provided offset without changing size or DOM order.",
);
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```powershell
$qqNode = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
& $qqNode --test .\tests\renderer-inject.test.mjs
```

Expected: exit code `1`; the first new assertion reports that `TOPBAR_UTILITY_CLASS` is missing.

- [ ] **Step 3: Add constants and marker cleanup helpers**

Add these constants beside the existing renderer IDs:

```js
  const TOPBAR_UTILITY_CLASS = "qq-skin-native-topbar-utilities";
  const TOPBAR_UTILITY_OFFSET = "--qq-skin-topbar-utility-offset";
```

Add this helper immediately before `findRetroTitle`:

```js
  const clearNativeTopbarUtilities = (active = null) => {
    for (const node of document.querySelectorAll(`.${TOPBAR_UTILITY_CLASS}`)) {
      if (node === active) continue;
      node.classList.remove(TOPBAR_UTILITY_CLASS);
      node.style.removeProperty(TOPBAR_UTILITY_OFFSET);
    }
  };
```

- [ ] **Step 4: Implement the measured utility synchronization**

Add this function immediately after `clearNativeTopbarUtilities`:

```js
  const syncNativeTopbarUtilities = () => {
    const menubar = [...document.querySelectorAll('[role="menubar"]')].find((candidate) => {
      if (typeof candidate.getBoundingClientRect !== "function") return false;
      const box = candidate.getBoundingClientRect();
      return box.width > 0 && box.height > 0 &&
        [...candidate.children].some((node) => node.matches?.('[role="menuitem"]'));
    });
    const topbar = menubar?.parentElement;
    if (!menubar || !topbar) {
      clearNativeTopbarUtilities();
      return;
    }

    const menuItems = [...menubar.children].filter((node) => {
      if (!node.matches?.('[role="menuitem"]') ||
          typeof node.getBoundingClientRect !== "function") return false;
      const box = node.getBoundingClientRect();
      return box.width > 0 && box.height > 0;
    });
    if (!menuItems.length) {
      clearNativeTopbarUtilities();
      return;
    }

    const menubarBox = menubar.getBoundingClientRect();
    const menuRight = Math.max(...menuItems.map((node) => node.getBoundingClientRect().right));
    const utilityButtons = [...document.querySelectorAll('button[aria-label]')].filter((button) => {
      if (topbar.contains(button) || typeof button.getBoundingClientRect !== "function") return false;
      const box = button.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.left >= menubarBox.left &&
        box.top < menubarBox.bottom && box.bottom > menubarBox.top;
    });
    if (utilityButtons.length < 2) {
      clearNativeTopbarUtilities();
      return;
    }

    let utilityGroup = utilityButtons[0].parentElement;
    while (utilityGroup && !utilityButtons.every((button) => utilityGroup.contains(button))) {
      utilityGroup = utilityGroup.parentElement;
    }
    if (!utilityGroup || typeof utilityGroup.getBoundingClientRect !== "function") {
      clearNativeTopbarUtilities();
      return;
    }

    const utilityBox = utilityGroup.getBoundingClientRect();
    const offset = Math.max(0, Math.ceil(menuRight + 8 - utilityBox.left));
    const fits = utilityBox.right + offset <= window.innerWidth - 8;
    if (!offset || !fits) {
      clearNativeTopbarUtilities();
      return;
    }

    clearNativeTopbarUtilities(utilityGroup);
    utilityGroup.classList.add(TOPBAR_UTILITY_CLASS);
    setStyleProperty(utilityGroup, TOPBAR_UTILITY_OFFSET, `${offset}px`);
  };
```

- [ ] **Step 5: Connect synchronization, CSS, and cleanup**

Call the function after home-utility marker synchronization and before the early `shellMain` return in `syncRouteState`:

```js
    for (const candidate of homeUtilityBars) candidate.classList.add("qq-skin-home-utility");
    syncNativeTopbarUtilities();

    if (!shellMain || !document.body) return;
```

Add cleanup beside the existing marker cleanup calls:

```js
    clearNativeTopbarUtilities();
```

Add this CSS after the application-menu contrast rules:

```css
html.codex-qq-skin[data-dream-shell="light"] .qq-skin-native-topbar-utilities {
  translate: var(--qq-skin-topbar-utility-offset, 0px) 0;
}
```

- [ ] **Step 6: Run focused and full automated verification**

Run:

```powershell
$qqNode = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
& $qqNode --test .\tests\renderer-inject.test.mjs
$testFiles = Get-ChildItem -LiteralPath .\tests -Filter *.test.mjs | Sort-Object Name | Select-Object -ExpandProperty FullName
& $qqNode --test @testFiles
$env:Path = (Split-Path -Parent $qqNode) + ";" + $env:Path
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\tests\run-tests.ps1
```

Expected: the focused renderer test passes; the full Node suite has `0` failures; the PowerShell suite exits `0` with only its deliberate negative-path warnings.

- [ ] **Step 7: Hot-apply and verify collision-free live geometry**

Back up and hot-apply both `assets/qq-skin.css` and `assets/renderer-inject.js` to the installed engine, verify source/installed SHA256 equality for both files, and invoke the installed injector once with the recorded port, browser ID, and theme directory.

Use CDP to assert these live conditions:

```text
menuItems.every(color == "rgb(36, 95, 145)")
hideSidebar/back/forward.every(color != "rgb(36, 95, 145)")
utilityLeft >= menuRight + 8
utilityRight <= viewportWidth - 8
documentOverflow.x == false
```

Capture `logs/native-topbar-collision-free.png` and visually confirm the order `Codex | File | Edit | View | Help | Search | Notifications` with no overlap.

- [ ] **Step 8: Commit the collision fix**

```powershell
git add -- assets/renderer-inject.js assets/qq-skin.css tests/renderer-inject.test.mjs
git diff --cached --check
git commit -m "Prevent native top bar control overlap"
```
