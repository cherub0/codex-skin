# Native Top Bar Contrast Design

## Goal

Make the native Codex top-bar menu labels and action icons readable in the fixed light Retro QQ skin while preserving native behavior, control sizes, and window drag regions.

The affected controls include the visible menu labels such as File, Edit, View, and Help, plus native search and notification actions. The change does not add, remove, reorder in the DOM, or clone controls; it may visually translate the existing utility group just far enough to clear the menu.

## Current Problem

The fixed light shell paints a pale top-bar background, but some native foreground tokens remain close to white. Menu labels and SVG icons therefore have insufficient contrast and appear missing even though the controls are still present and interactive.

Existing rules style the injected Retro QQ toolbar and cloned right-side window controls, but they do not establish a complete foreground and interaction-state contract for the native top bar shown in the supplied screenshot.

Live inspection of Codex 26.727 also shows two native groups occupying the same horizontal range: the application menu spans approximately `x=122-325`, while the sidebar search/notification utility group spans approximately `x=230-283`. Recoloring every top-bar button exposes low-contrast navigation controls and makes the pre-existing collision visible.

## Selected Approach

Apply contrast rules only to direct application-menu items, leaving sibling navigation controls on their native foreground tokens. Mark the separate search/notification utility group and translate it to the first free position after the visible Help item.

The renderer will calculate the required utility offset from live bounding rectangles instead of hard-coding a pixel distance. This approach is preferred over global token remapping, a fixed transform, or cloning controls: it adapts to localization and display scaling, preserves native handlers, and does not affect the sidebar, conversation content, editor, terminal, or dialogs.

## Visual Contract

- Preserve control sizes, hit areas, DOM order, and the visual order `Codex | File | Edit | View | Help | Search | Notifications`.
- Use QQ blue `#245f91` for default menu text; preserve the already-readable native QQ-blue treatment of visible search and notification icons.
- Make nested SVG elements inherit `currentColor` so icons cannot retain a white native foreground.
- Use `#dceeff` as the hover background with a 6px corner radius.
- Use `#c7e3fa` for pressed, expanded, or selected states.
- Preserve a visible blue keyboard-focus outline.
- Use a muted blue-gray only for genuinely disabled controls.
- Do not add permanent borders or button chrome in the resting state.
- Leave Hide Sidebar, Back, and Forward on their native low-contrast foreground so they do not become visually superimposed on Codex.
- Translate the utility group by only the measured collision distance plus an 8px gap; do not change top-bar height or button dimensions.

## Selector and Isolation Strategy

Contrast rules must be anchored to `html.codex-qq-skin[data-dream-shell="light"]` and direct `[role="menubar"] > [role="menuitem"]` descendants of the semantic application top bar. They must not target every button in that container.

The implementation must not use broad selectors such as all `header button`, all `button`, all `svg`, or global foreground-token overrides. The renderer must add a dedicated marker class only to the verified search/notification utility group, found from visible buttons aligned with and horizontally intersecting the menubar while excluding buttons contained by the application-menu top bar itself.

The utility marker and CSS offset variable must be applied idempotently during the existing renderer synchronization pass. Stale markers must be removed when the target group changes, and cleanup must remove both the marker and inline variable.

The offset is `max(0, menuRight + 8px - utilityLeft)`. It is applied only when the translated utility group remains inside the viewport with an 8px right safety gap; otherwise the marker and offset are cleared so Codex retains its native narrow-width overflow behavior.

## Interaction and Accessibility

Native click handlers, menus, shortcuts, tooltips, and notification behavior remain owned by Codex. The skin changes presentation only.

Hover, active, expanded, and focus-visible states must remain distinguishable. The implementation must not set `pointer-events`, replace accessible names, alter tab order, or cover the native controls with the decorative Retro shell.

## Responsive Behavior

The same menu color contract applies at narrow widths. The measured utility translation is enabled only when the full group fits after the visible menu and inside the viewport. Otherwise the skin clears the translation and preserves Codex's native overflow behavior; it must not force hidden menu entries back into view, increase the top-bar height, or create horizontal document overflow.

## Testing

Automated tests will verify that:

1. Fixed-light direct application-menu items receive the selected QQ blue foreground.
2. Nested SVG icons inherit the control foreground.
3. Hover and active/expanded states receive the selected pale-blue backgrounds.
4. Focus-visible retains an explicit outline.
5. Selectors are scoped to the skin's fixed-light native top bar.
6. Hide Sidebar, Back, and Forward are excluded from the QQ-blue menu rule.
7. The renderer marks only the colliding utility group, computes the 8px clearance offset, clears stale markers, and removes the marker during cleanup.
8. No global button, SVG, or foreground-token rule is introduced.
9. Existing title penguin, native window controls, and task-surface tests continue to pass.

Manual verification will confirm that File, Edit, View, Help, Search, and Notifications are readable at rest and on hover in the selected visual order, with no overlapping rectangles, horizontal overflow, or blocked native actions.

## Non-Goals

- Reordering the native top-bar DOM or changing command ownership.
- Moving or cloning individual native controls outside their existing DOM parents.
- Converting entries into permanently bordered buttons.
- Adding new commands.
- Changing the injected Retro QQ toolbar below the title bar.
- Modifying Codex window controls or the left-aligned penguin.
