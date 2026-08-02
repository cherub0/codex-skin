# Left-Aligned Title Penguin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the Retro QQ title-bar penguin to the left edge and keep the title immediately beside it at every supported viewport width.

**Architecture:** Keep the existing renderer markup and change only the positioning declarations in `assets/qq-skin.css`. Protect the desktop and narrow-screen values with a source-level regression in the existing renderer test, then hot-apply only the CSS to the installed runtime for visual verification.

**Tech Stack:** CSS, Node.js 24 built-in test runner, PowerShell 5.1 runtime tests, existing CDP injector.

## Global Constraints

- The title-bar penguin uses `left: 12px` at all viewport widths.
- The title text uses `left: 50px` at all viewport widths.
- The desktop penguin remains 34px wide, producing a 4px title gap.
- The max-760px penguin remains 31px wide, producing a 7px title gap.
- Keep the title's existing right-side safe areas (`128px` desktop and `112px` at max 760px).
- Do not change the toolbar, native window controls, three-pane content, or responsive visibility behavior.
- Do not close or restart Codex during hot application.

---

### Task 1: Left-align the title penguin and title

**Files:**
- Modify: `tests/renderer-inject.test.mjs`
- Modify: `assets/qq-skin.css:260-280`
- Modify: `assets/qq-skin.css:433-448`

**Interfaces:**
- Consumes: Existing `.dream-retro-title-penguin` and `.dream-retro-titlebar strong` markup emitted by `assets/renderer-inject.js`.
- Produces: CSS positioning contract with `left: 12px` for the penguin and `left: 50px` for the title in both base and max-760px rules.

- [ ] **Step 1: Add the failing positioning regression**

Add these assertions near the existing shell CSS assertions in `tests/renderer-inject.test.mjs`:

```js
assert.match(
  css,
  /\.dream-retro-title-penguin\s*\{[^}]*left:\s*12px[^}]*width:\s*34px/,
  "The desktop title penguin must sit at the left edge without changing size.",
);
assert.match(
  css,
  /\.dream-retro-titlebar strong\s*\{[^}]*left:\s*50px[^}]*right:\s*128px/,
  "The desktop title must follow the left-aligned penguin and preserve its control safe area.",
);
assert.match(
  css,
  /@media\s*\(max-width:\s*760px\)[\s\S]*?\.dream-retro-title-penguin\s*\{[^}]*left:\s*12px[^}]*width:\s*31px[^}]*height:\s*31px[^}]*\}[\s\S]*?\.dream-retro-titlebar strong\s*\{[^}]*left:\s*50px[^}]*right:\s*112px/,
  "The narrow title bar must retain left alignment and its native-control safe area.",
);
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```powershell
& "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe" --test .\tests\renderer-inject.test.mjs
```

Expected: exit code `1`; the new desktop title-penguin assertion reports that `left: 12px` is missing.

- [ ] **Step 3: Apply the minimal CSS change**

Change the base declarations in `assets/qq-skin.css` to:

```css
.dream-retro-title-penguin {
  position: absolute;
  left: 12px;
  top: 2px;
  width: 34px;
  height: 34px;
  object-fit: contain;
  filter: drop-shadow(0 1px 1px rgb(5 39 91 / .58));
}

.dream-retro-titlebar strong {
  position: absolute;
  left: 50px;
  right: 128px;
```

Change only the horizontal offsets in the max-760px rules:

```css
.dream-retro-title-penguin { left: 12px; width: 31px; height: 31px; }
.dream-retro-titlebar strong {
  left: 50px;
  right: 112px;
```

- [ ] **Step 4: Run focused and full automated verification**

Run:

```powershell
$node = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
& $node --test .\tests\renderer-inject.test.mjs
$testFiles = Get-ChildItem -LiteralPath .\tests -Filter *.test.mjs | Sort-Object Name | Select-Object -ExpandProperty FullName
& $node --test @testFiles
$env:Path = (Split-Path -Parent $node) + ";" + $env:Path
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\tests\run-tests.ps1
```

Expected: focused renderer test passes; full Node suite reports `10` tests and `0` failures; PowerShell suite exits `0` with its expected forced-cleanup fixture warnings.

- [ ] **Step 5: Hot-apply the CSS and inspect the live title bar**

Back up the installed CSS to a uniquely named directory under `%LOCALAPPDATA%\CodexQQSkin\engine-backups`, copy only `assets/qq-skin.css` into the installed engine, and verify source/installed SHA256 equality. Invoke the installed injector once with the recorded port and browser ID; do not stop or restart Codex.

Expected live result:

```json
{
  "pass": true,
  "documentOverflow": { "x": false, "y": false }
}
```

Capture `logs/left-aligned-title-penguin.png` and verify visually that the penguin starts 12px from the title-bar content edge, the title begins at 50px, and the right-side controls are unchanged.

- [ ] **Step 6: Commit the implementation**

```powershell
git add -- assets/qq-skin.css tests/renderer-inject.test.mjs
git diff --cached --check
git commit -m "Align QQ title penguin left"
```

The screenshot remains an ignored local verification artifact and is not force-added.
