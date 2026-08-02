# Native Top Bar Contrast Design

## Goal

Make the native Codex top-bar menu labels and action icons readable in the fixed light Retro QQ skin while preserving native behavior, control sizes, and window drag regions.

The affected controls include the visible menu labels such as File, Edit, View, and Help, plus native search and notification actions. The change does not add, remove, reparent, or clone controls. It promotes the existing utility group to Chromium's top layer with a manual Popover while retaining its React-owned DOM parent.

## Current Problem

The fixed light shell paints a pale top-bar background, but some native foreground tokens remain close to white. Menu labels and SVG icons therefore have insufficient contrast and appear missing even though the controls are still present and interactive.

Existing rules style the injected Retro QQ toolbar and cloned right-side window controls, but they do not establish a complete foreground and interaction-state contract for the native top bar shown in the supplied screenshot.

Live inspection of Codex 26.727 also shows two native groups occupying the same horizontal range: the application menu spans approximately `x=122-325`, while the sidebar search/notification utility group spans approximately `x=230-283`. Recoloring every top-bar button exposes low-contrast navigation controls and makes the pre-existing collision visible.

## Selected Approach

Apply contrast rules only to direct application-menu items, leaving sibling navigation controls on their native foreground tokens. Mark the separate search/notification utility group and position its manual Popover directly after the visible Help item.

Live verification showed that translating the group cannot work reliably: its sidebar ancestors use paint containment, overflow clipping, and a lower stacking level than the application top bar. Direct reparenting was also rejected because React still owns the original host-parent relationship. The renderer therefore uses the browser top layer to escape clipping without changing the React DOM hierarchy, preserving the native buttons and handlers.

## Visual Contract

- Preserve control sizes, hit areas, native command ownership, and the visual order `Codex | File | Edit | View | Help | Search | Notifications`.
- Use QQ blue `#245f91` for default menu text; preserve the already-readable native QQ-blue treatment of visible search and notification icons.
- Make nested SVG elements inherit `currentColor` so icons cannot retain a white native foreground.
- Use `#dceeff` as the hover background with a 6px corner radius.
- Use `#c7e3fa` for pressed, expanded, or selected states.
- Preserve a visible blue keyboard-focus outline.
- Use a muted blue-gray only for genuinely disabled controls.
- Do not add permanent borders or button chrome in the resting state.
- Leave Hide Sidebar, Back, and Forward on their native low-contrast foreground so they do not become visually superimposed on Codex.
- Place the utility group immediately after the menubar; the menubar's existing right padding supplies the 8px visual gap without changing top-bar height or button dimensions.

## Selector and Isolation Strategy

Contrast rules must be anchored to `html.codex-qq-skin[data-dream-shell="light"]` and direct `[role="menubar"] > [role="menuitem"]` descendants of the semantic application top bar. They must not target every button in that container.

The implementation must not use broad selectors such as all `header button`, all `button`, all `svg`, or global foreground-token overrides. The renderer must add a dedicated marker class only to the verified search/notification utility group, found from visible buttons aligned with and horizontally intersecting the menubar while excluding buttons contained by the application-menu top bar itself.

The Popover placement must be applied idempotently during the existing renderer synchronization pass. Stale markers and Popover attributes must be removed when the target group changes, and cleanup must hide the Popover and clear its positioning variables.

Candidate discovery uses the two leftmost visible buttons aligned with the menubar while excluding buttons already contained by the application top bar. Limiting the candidates prevents a scrolled conversation button in the same horizontal band from being mistaken for part of the utility group.

## Interaction and Accessibility

Native click handlers, menus, shortcuts, tooltips, and notification behavior remain owned by Codex. The skin changes presentation only.

Hover, active, expanded, and focus-visible states must remain distinguishable. The marker explicitly restores `pointer-events: auto`; it does not replace accessible names, alter tab order, reparent React nodes, or cover the controls with the decorative Retro shell.

## Responsive Behavior

The same menu color contract applies at narrow widths. The existing top-bar flex layout retains ownership of overflow behavior; the skin must not force hidden menu entries back into view, increase the top-bar height, or create horizontal document overflow.

## Testing

Automated tests will verify that:

1. Fixed-light direct application-menu items receive the selected QQ blue foreground.
2. Nested SVG icons inherit the control foreground.
3. Hover and active/expanded states receive the selected pale-blue backgrounds.
4. Focus-visible retains an explicit outline.
5. Selectors are scoped to the skin's fixed-light native top bar.
6. Hide Sidebar, Back, and Forward are excluded from the QQ-blue menu rule.
7. The renderer marks only a compact two-button utility group, rejects unsafe common ancestors, uses a manual Popover, and removes the Popover during cleanup.
8. No global button, SVG, or foreground-token rule is introduced.
9. Existing title penguin, native window controls, and task-surface tests continue to pass.

Manual verification will confirm that File, Edit, View, Help, Search, and Notifications are readable at rest and on hover in the selected visual order, with no overlapping rectangles, horizontal overflow, or blocked native actions.

## Non-Goals

- Moving or cloning individual buttons separately from their existing utility group.
- Changing native command ownership, accessible names, or tab order.
- Converting entries into permanently bordered buttons.
- Adding new commands.
- Changing the injected Retro QQ toolbar below the title bar.
- Modifying Codex window controls or the left-aligned penguin.
