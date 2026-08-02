# Native Top Bar Contrast Implementation Plan

> Revised after live Codex 26.727 inspection showed that the sidebar utility group is paint-contained, clipped, and stacked below the application menu bar. A transform-only implementation produced correct rectangles but invisible and blocked controls.

**Goal:** Make File, Edit, View, Help, Search, and Priority/Notifications readable and usable in the fixed-light Retro QQ skin without recoloring unrelated navigation controls.

**Architecture:** Scope contrast CSS to direct application-menu items. Discover the two leftmost visible utility buttons aligned with the menubar, validate that their shared group is compact and safe, then promote that original group to Chromium's top layer as a manual Popover. Measure fixed coordinates immediately after the menubar while leaving the React-owned DOM parent unchanged; hide and clear the Popover during cleanup.

**Files:**

- Modify: `assets/qq-skin.css`
- Modify: `assets/renderer-inject.js`
- Modify: `tests/renderer-inject.test.mjs`
- Verify: installed assets under `%LOCALAPPDATA%\CodexQQSkin\engine\assets`

## Task 1: Scope native menu contrast

1. Add failing assertions for fixed-light direct `[role="menubar"] > [role="menuitem"]` rules.
2. Confirm broad ancestor button/icon selectors are absent.
3. Add QQ blue `#245f91`, pale-blue hover `#dceeff`, active `#c7e3fa`, focus outline, and disabled color rules.
4. Run the focused renderer test and the full Node/PowerShell suites.

## Task 2: Promote the native utility group above clipping

1. Add renderer assertions for:
   - stable `.qq-skin-native-topbar-utilities` marker;
   - stable top/left positioning variables;
   - two-leftmost aligned-button discovery;
   - compact-group and unsafe-ancestor rejection;
   - manual `showPopover()` placement without DOM reparenting;
   - `hidePopover()` cleanup;
   - cleanup integration.
2. Confirm the focused test fails before production changes.
3. Implement `clearNativeTopbarUtilities()` to hide the Popover, remove its attribute and marker, and clear position variables.
4. Implement `syncNativeTopbarUtilities()`:
   - find a visible semantic menubar;
   - retain an already attached live group;
   - find visible aligned `button[aria-label]` candidates outside the top bar;
   - sort candidates by left edge and retain the first two so scrolled content cannot join the group;
   - find their shared group;
   - reject groups wider than 160px, taller than 64px, containing the topbar, contained by it, or containing other labeled buttons;
   - calculate fixed top/left coordinates after the last visible menu item;
   - open the original group as a manual Popover without changing its DOM parent.
5. Call synchronization before the route pass can return early and restoration during cleanup.
6. Revalidate candidates on every pass so React subtree replacement naturally drops stale detached nodes.

## Task 3: Style and verify the attached group

1. Add fixed-light marker CSS that overrides the group's native auto margin, removes legacy transforms, and restores pointer interaction:

   ```css
   html.codex-qq-skin[data-dream-shell="light"] .qq-skin-native-topbar-utilities {
     position: fixed !important;
     inset: var(--qq-skin-topbar-utility-top) auto auto var(--qq-skin-topbar-utility-left) !important;
     pointer-events: auto !important;
   }
   ```

2. Apply QQ blue to its buttons and nested SVGs, plus pale-blue hover.
3. Run focused and complete automated verification:

   ```powershell
   $qqNode = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
   & $qqNode --test .\tests\renderer-inject.test.mjs
   $testFiles = Get-ChildItem .\tests -Filter *.test.mjs | Sort-Object Name | Select-Object -ExpandProperty FullName
   & $qqNode --test @testFiles
   $env:Path = (Split-Path -Parent $qqNode) + ";" + $env:Path
   powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\tests\run-tests.ps1
   ```

4. Back up installed CSS/renderer assets, hot-apply both files, and inject twice to exercise adoption.
5. Verify live geometry and behavior:
   - utility group remains in the native sidebar DOM parent and is `:popover-open`;
   - visual gap after Help is 8px;
   - both buttons compute to `rgb(36, 95, 145)`;
   - Search hover computes to `rgb(220, 238, 255)`;
   - `elementFromPoint` resolves to each native button;
   - one open marker remains after repeated injection;
   - closing and reopening the sidebar recreates the Popover without renderer exceptions;
   - no horizontal document overflow.
6. Capture and visually inspect `logs/native-topbar-collision-free.png`.
7. Run `git diff --check`, repeat complete tests, and commit the renderer, CSS, tests, and revised documentation together.
