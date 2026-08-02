# Unified Light QQ Skin Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the split light-frame/dark-workspace appearance with a fixed light-blue QQ visual system while preserving readable dark code surfaces and the classic three-pane layout.

**Architecture:** Keep the existing theme-to-renderer pipeline unchanged: `theme.json` selects the fixed light shell, `renderer-inject.js` continues to apply route/layout markers, and `qq-skin.css` owns presentation. Add behavioral contract coverage to the existing PowerShell theme-store test and renderer CSS test, then deploy by updating only the active theme's `appearance`, applying the source payload live, and installing the verified runtime on the next safe Codex exit.

**Tech Stack:** Node.js 24.14.0, Windows PowerShell 5.1, Chromium DevTools Protocol, JavaScript renderer injection, CSS, JSON theme configuration.

## Global Constraints

- Support the official `OpenAI.Codex` Store package and keep CDP bound to verified loopback port `9335`.
- Require Node.js 22 or newer; use the verified bundled Node.js 24.14.0 runtime on this machine.
- Keep the theme fixed to `appearance: "light"`; do not follow the native or system dark mode.
- Keep code blocks, terminal output, and diff surfaces dark only inside their explicit technical-content containers.
- Preserve the classic three-pane layout on wide screens and hide the right companion below `1180px`.
- Preserve native Codex behavior, navigation, input, window controls, and skin pause/remove cleanup.
- Do not overwrite unrelated active-theme fields or the user's selected image.
- Do not refactor injector, installer, or Windows process lifecycle code as part of this visual change.
- Preserve all pre-existing uncommitted workspace changes and stage only files belonging to each task.

---

### Task 1: Fixed Light Theme Contract

**Files:**
- Modify: `tests/run-tests.ps1:669-676`
- Modify: `assets/theme.json:1-35`

**Interfaces:**
- Consumes: `Initialize-QQSkinThemeStore -SkillRoot <root> -StateRoot <temp-root>` and `Read-QQSkinTheme -ThemeDirectory <active-theme>`.
- Produces: the default theme contract `Theme.appearance -ceq 'light'`, consumed by `resolvedShell()` in `assets/renderer-inject.js`.

- [ ] **Step 1: Change the default-theme assertion to require fixed light appearance**

In `tests/run-tests.ps1`, change the existing seeded-theme assertion from `auto` to `light`:

```powershell
$initialTheme = Read-QQSkinTheme -ThemeDirectory $themePaths.Active
if ($initialTheme.Theme.id -cne 'retro-qq-windows' -or
  $initialTheme.Theme.name -cne 'Codex Retro QQ Skin' -or
  $initialTheme.Theme.appearance -cne 'light' -or
  $initialTheme.Theme.art.safeArea -cne 'center' -or
  $initialTheme.Theme.art.taskMode -cne 'ambient' -or
  [System.IO.Path]::GetExtension($initialTheme.ImagePath) -cne '.png') {
  throw 'Default Windows theme did not seed the fixed light Retro QQ contract.'
}
```

- [ ] **Step 2: Run the full PowerShell suite and verify the new assertion fails**

Run:

```powershell
$env:CODEX_QQ_SKIN_NODE = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\tests\run-tests.ps1
```

Expected: FAIL with `Default Windows theme did not seed the fixed light Retro QQ contract.` because `assets/theme.json` still contains `"appearance": "auto"`.

- [ ] **Step 3: Set the source theme to fixed light**

In `assets/theme.json`, make the single configuration change:

```json
"appearance": "light"
```

Do not alter the existing layout, artwork, image, or color fields in this task.

- [ ] **Step 4: Run the full PowerShell suite and verify the fixed-light contract passes**

Run the command from Step 2 again.

Expected: exit code `0` and final output beginning with `PASS: config transactions`.

- [ ] **Step 5: Commit the fixed-light contract**

```powershell
git add -p -- assets/theme.json tests/run-tests.ps1
git diff --cached -- assets/theme.json tests/run-tests.ps1
git commit -m "Fix QQ skin to light appearance"
```

Stage only the `appearance` and fixed-light assertion hunks shown in this task; leave pre-existing unrelated hunks unstaged.

---

### Task 2: Light Task Surface, Messages, and Composer

**Files:**
- Modify: `tests/renderer-inject.test.mjs:37-52`
- Modify: `assets/qq-skin.css:60-103, 556-763, 1270-1362, 2560-end`

**Interfaces:**
- Consumes: `html.codex-qq-skin[data-dream-shell="light"]`, `main.main-surface:not(.qq-skin-home-shell)`, `[data-user-message-bubble="true"]`, `.composer-surface-chrome`, and existing Codex code/diff containers.
- Produces: a light task surface with dark blue-gray text, pale-blue user bubbles, a white-blue composer, and scoped dark technical surfaces.

- [ ] **Step 1: Add failing renderer style-contract assertions**

Append these assertions to `tests/renderer-inject.test.mjs`:

```js
assert.match(
  css,
  /data-dream-shell="light"[^}]*main\.main-surface:not\(\.qq-skin-home-shell\)[\s\S]*?background:\s*#f7fbff\s*!important/,
  "The fixed light shell must paint the task surface light blue-white.",
);
assert.match(
  css,
  /data-user-message-bubble="true"[\s\S]*?background:\s*linear-gradient\(180deg,\s*#eef7ff,\s*#dcecf9\)\s*!important/,
  "User messages must retain the selected pale-blue QQ bubble.",
);
assert.match(
  css,
  /composer-surface-chrome[\s\S]*?background:\s*linear-gradient\(180deg,\s*#ffffff\s*0%,\s*#eaf6ff\s*100%\)\s*!important/,
  "The task composer must use the selected white-blue panel.",
);
assert.doesNotMatch(
  css,
  /data-dream-shell="light"[^}]*main\.main-surface:not\(\.qq-skin-home-shell\)[^{]*\{[^}]*background:\s*(?:#111318|#000|black)/i,
  "The fixed light task surface must not regress to a black background.",
);
```

- [ ] **Step 2: Run the renderer contract and verify it fails on the missing exact task-surface rule**

Run:

```powershell
& "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe" .\tests\renderer-inject.test.mjs
```

Expected: FAIL with `The fixed light shell must paint the task surface light blue-white.`

- [ ] **Step 3: Consolidate the fixed-light task styles**

In `assets/qq-skin.css`, keep the existing dark variables as fallback, then make the light shell authoritative with these exact surface rules. Merge with existing matching blocks instead of appending duplicates:

```css
html.codex-qq-skin[data-dream-shell="light"] {
  color-scheme: light !important;
  --ds-bg: #f3f7fb;
  --ds-panel: #ffffff;
  --ds-panel-2: #eaf4ff;
  --ds-text: #17395f;
  --ds-muted: #4d7398;
  --ds-line: rgba(46, 108, 172, .24);
  --ds-bg-rgb: 243 247 251;
  --ds-panel-rgb: 255 255 255;
  --ds-panel-2-rgb: 234 244 255;
  --ds-text-rgb: 23 57 95;
  --ds-muted-rgb: 77 115 152;
}

html.codex-qq-skin[data-dream-shell="light"]
  main.main-surface:not(.qq-skin-home-shell) {
  background: #f7fbff !important;
  color: #17395f !important;
  border-color: rgb(94 158 208 / .58) !important;
  box-shadow: -5px 0 16px rgb(38 91 143 / .10) !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  main.main-surface:not(.qq-skin-home-shell)::before {
  background-image:
    linear-gradient(180deg, rgb(255 255 255 / .88), rgb(232 245 255 / .78)),
    var(--qq-skin-art) !important;
  background-position: center, var(--ds-art-position) !important;
  background-size: 100% 100%, cover !important;
  opacity: .32 !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  main.main-surface:not(.qq-skin-home-shell) article {
  color: #17395f !important;
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  text-shadow: none !important;
  backdrop-filter: none !important;
}

html.codex-qq-skin[data-dream-shell="light"][data-dream-three-pane="true"]
  main.main-surface:not(.qq-skin-home-shell) [data-user-message-bubble="true"] {
  max-width: 84% !important;
  color: #17395f !important;
  border: 1px solid rgb(75 135 190 / .36) !important;
  border-radius: 10px 10px 4px 10px !important;
  background: linear-gradient(180deg, #eef7ff, #dcecf9) !important;
  box-shadow: 0 3px 10px rgb(42 92 143 / .10) !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  main.main-surface:not(.qq-skin-home-shell) .composer-surface-chrome {
  color: #17395f !important;
  border: 1px solid #78add8 !important;
  border-radius: 12px !important;
  background: linear-gradient(180deg, #ffffff 0%, #eaf6ff 100%) !important;
  box-shadow: 0 5px 16px rgb(35 82 132 / .14) !important;
  backdrop-filter: none !important;
}
```

Retain dark backgrounds only on existing selectors that explicitly identify code, preformatted output, terminal content, and diff content. Do not use an unscoped `main.main-surface` dark override.

- [ ] **Step 4: Run the focused renderer test and all Node tests**

Run:

```powershell
$node = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
& $node .\tests\renderer-inject.test.mjs
& $node --test .\tests\*.test.mjs
```

Expected: both commands exit `0`; the focused test prints `PASS: QQ renderer template keeps the classic retro QQ shell payload.` and the Node test runner reports zero failures.

- [ ] **Step 5: Commit the task-surface styling**

```powershell
git add -p -- assets/qq-skin.css tests/renderer-inject.test.mjs
git diff --cached -- assets/qq-skin.css tests/renderer-inject.test.mjs
git commit -m "Unify QQ skin task surface in light blue"
```

Stage only Task 2 hunks; leave pre-existing unrelated hunks unstaged.

---

### Task 3: Refine Chrome, Sidebars, and Compact Double Cards

**Files:**
- Modify: `tests/renderer-inject.test.mjs:37-end`
- Modify: `assets/qq-skin.css:289-352, 482-555, 722-1065, 1270-1366, 2460-end`

**Interfaces:**
- Consumes: `.dream-retro-toolbar`, `aside.app-shell-left-panel`, `[data-pip-obstacle="thread-summary-panel"]`, `#codex-qq-skin-right-tray`, `#codex-qq-skin-companion`, and `data-dream-three-pane` state maintained by `syncRouteState()`.
- Produces: higher-contrast toolbar controls, a softer left sidebar, compact environment/companion cards, and a right rail hidden below `1180px` without changing native toggles.

- [ ] **Step 1: Add failing compact-layout assertions**

Append to `tests/renderer-inject.test.mjs`:

```js
assert.match(
  css,
  /#codex-qq-skin-companion\s*\{[\s\S]*?--dream-companion-height:\s*clamp\(220px,\s*30vh,\s*276px\)/,
  "The companion card must use the compact selected height.",
);
assert.match(
  css,
  /@media\s*\(max-width:\s*1179px\)[\s\S]*?#codex-qq-skin-companion[\s\S]*?display:\s*none\s*!important/,
  "The companion must yield to task content below the three-pane threshold.",
);
assert.match(
  css,
  /dream-retro-toolbar button[\s\S]*?color:\s*#214f78/,
  "Toolbar labels must be readable on the light QQ toolbar.",
);
```

- [ ] **Step 2: Run the renderer contract and verify it fails on compact height**

Run:

```powershell
& "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe" .\tests\renderer-inject.test.mjs
```

Expected: FAIL with `The companion card must use the compact selected height.` because the current card uses `clamp(250px, 36vh, 318px)`.

- [ ] **Step 3: Apply the selected chrome and double-card treatment**

Merge these values into the existing matching rules in `assets/qq-skin.css`:

```css
.dream-retro-toolbar button {
  color: #214f78;
  text-shadow: none;
}

html.codex-qq-skin[data-dream-shell="light"] aside.app-shell-left-panel {
  background: linear-gradient(180deg, #f8fcff 0%, #e2f2ff 56%, #edf7ff 100%) !important;
  border-right: 1px solid rgb(94 158 208 / .62) !important;
  box-shadow: 4px 0 12px rgb(38 91 143 / .08) !important;
}

html.codex-qq-skin[data-dream-shell="light"]
  aside.app-shell-left-panel [aria-current="page"],
html.codex-qq-skin[data-dream-shell="light"]
  aside.app-shell-left-panel [class~="bg-token-list-hover-background"] {
  color: #0f5795 !important;
  border: 1px solid rgb(94 160 212 / .58) !important;
  background: linear-gradient(180deg, #e4f3ff, #c6e5fb) !important;
  box-shadow: inset 0 1px rgb(255 255 255 / .86), 0 2px 6px rgb(42 92 143 / .10) !important;
}

#codex-qq-skin-companion {
  --dream-companion-height: clamp(220px, 30vh, 276px);
}

html.codex-qq-skin[data-dream-shell="light"]
  [data-pip-obstacle="thread-summary-panel"],
html.codex-qq-skin[data-dream-shell="light"] #codex-qq-skin-companion {
  border-color: #78add8 !important;
  border-radius: 10px !important;
  background: linear-gradient(180deg, #ffffff, #e8f5ff) !important;
  box-shadow: 0 5px 14px rgb(45 96 145 / .12) !important;
}

html.codex-qq-skin[data-dream-three-pane="true"]
  [data-pip-obstacle="thread-summary-panel"] {
  height: calc(100vh - clamp(220px, 30vh, 276px) - 122px) !important;
}

@media (max-width: 1179px) {
  #codex-qq-skin-companion,
  #codex-qq-skin-right-tray {
    display: none !important;
  }
}
```

Keep the existing right-panel width at `300px`. Do not modify `syncRouteState()`, native summary-toggle behavior, or pointer-event behavior.

- [ ] **Step 4: Run the renderer contract and complete Node suite**

Run the two commands from Task 2 Step 4.

Expected: both commands exit `0` with zero Node test failures.

- [ ] **Step 5: Commit the chrome and card refinement**

```powershell
git add -p -- assets/qq-skin.css tests/renderer-inject.test.mjs
git diff --cached -- assets/qq-skin.css tests/renderer-inject.test.mjs
git commit -m "Refine QQ skin chrome and side cards"
```

Stage only Task 3 hunks; leave pre-existing unrelated hunks unstaged.

---

### Task 4: Deploy, Capture, and Verify the Live Skin

**Files:**
- Runtime state update: `%LOCALAPPDATA%\CodexQQSkin\active-theme\theme.json`
- Create verification artifact: `logs/unified-light-after.png`

**Interfaces:**
- Consumes: source `assets/theme.json`, source `assets/qq-skin.css`, current `state.json` browser identity, `Write-QQSkinTheme`, and `scripts/injector.mjs --once`.
- Produces: a live fixed-light skin on the verified Codex CDP session plus a screenshot showing the accepted design.

- [ ] **Step 1: Run all automated verification from a clean command invocation**

```powershell
$env:CODEX_QQ_SKIN_NODE = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
& $env:CODEX_QQ_SKIN_NODE --test .\tests\*.test.mjs
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\tests\run-tests.ps1
```

Expected: both commands exit `0`; no test reports a failure.

- [ ] **Step 2: Update only the active theme appearance**

Run this PowerShell snippet from the repository root. It preserves the current image, layout, colors, and all other theme fields:

```powershell
. .\scripts\common-windows.ps1
. .\scripts\theme-windows.ps1
$paths = Get-QQSkinThemePaths
$active = Read-QQSkinTheme -ThemeDirectory $paths.Active
$active.Theme.appearance = 'light'
Write-QQSkinTheme -ThemeDirectory $paths.Active -Theme $active.Theme
```

Expected: reading `%LOCALAPPDATA%\CodexQQSkin\active-theme\theme.json` as UTF-8 shows `"appearance": "light"`; the image path and color fields are unchanged.

- [ ] **Step 3: Apply the source payload to the current verified session and capture the result**

```powershell
$stateText = [System.IO.File]::ReadAllText(
  "$env:LOCALAPPDATA\CodexQQSkin\state.json",
  [System.Text.UTF8Encoding]::new($false)
)
$state = $stateText | ConvertFrom-Json
& $state.nodePath .\scripts\injector.mjs --once `
  --port $state.port `
  --browser-id $state.browserId `
  --theme-dir "$env:LOCALAPPDATA\CodexQQSkin\active-theme" `
  --timeout-ms 10000 `
  --screenshot .\logs\unified-light-after.png
```

Expected: exit code `0`, JSON result contains `"pass": true`, and `logs/unified-light-after.png` exists.

- [ ] **Step 4: Inspect the screenshot against the approved design**

Open `logs/unified-light-after.png` and verify all literal acceptance checks:

- central task background is light blue-white rather than black;
- assistant text is dark and readable without heavy card boxes;
- user bubble is pale blue;
- composer is white-blue with a single fine border;
- toolbar labels are readable;
- environment and robot cards are both visible, compact, and not clipped;
- dark styling remains confined to code, terminal output, and diff content;
- no document-level horizontal or vertical overflow is reported by `--verify`.

If one acceptance check fails, return to the responsible task and add a failing regression assertion before changing CSS.

- [ ] **Step 5: Install the verified runtime without force-closing Codex**

If Codex is closed, run:

```powershell
$env:CODEX_QQ_SKIN_NODE = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
powershell -NoProfile -ExecutionPolicy RemoteSigned -File ".\Install Codex Retro QQ Skin.ps1"
```

If Codex is still open, launch `scripts/install-when-codex-exits.ps1` hidden with the same explicit Node path and a 30-minute timeout. Confirm the waiter remains alive and its error log is empty; do not stop Codex from the implementation session.

- [ ] **Step 6: Verify installed source/runtime hashes after installation**

After the installer finishes, compare these source and installed files:

```powershell
$pairs = @(
  @('.\assets\theme.json', "$env:LOCALAPPDATA\CodexQQSkin\engine\assets\theme.json"),
  @('.\assets\qq-skin.css', "$env:LOCALAPPDATA\CodexQQSkin\engine\assets\qq-skin.css"),
  @('.\assets\renderer-inject.js', "$env:LOCALAPPDATA\CodexQQSkin\engine\assets\renderer-inject.js")
)
foreach ($pair in $pairs) {
  $sourceHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $pair[0]).Hash
  $runtimeHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $pair[1]).Hash
  if ($sourceHash -cne $runtimeHash) { throw "Installed runtime hash mismatch: $($pair[0])" }
}
```

Expected: no exception; all three hashes match.

- [ ] **Step 7: Confirm deployment artifacts remain untracked**

Run:

```powershell
git status --short -- logs .superpowers
```

Expected: `logs/unified-light-after.png` is ignored or untracked and `.superpowers/` is untracked. Do not stage either path, runtime state, or unrelated dirty files.
