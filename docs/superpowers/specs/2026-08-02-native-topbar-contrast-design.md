# Native Top Bar Contrast Design

## Goal

Make the native Codex top-bar menu labels and action icons readable in the fixed light Retro QQ skin while preserving the current layout, native behavior, and window drag regions.

The affected controls include the visible menu labels such as File, Edit, and Help, plus native search and notification actions. The change does not add, remove, reorder, or clone controls.

## Current Problem

The fixed light shell paints a pale top-bar background, but some native foreground tokens remain close to white. Menu labels and SVG icons therefore have insufficient contrast and appear missing even though the controls are still present and interactive.

Existing rules style the injected Retro QQ toolbar and cloned right-side window controls, but they do not establish a complete foreground and interaction-state contract for the native top bar shown in the supplied screenshot.

## Selected Approach

Add narrowly scoped CSS rules for the native top-bar container and its interactive descendants.

This approach is preferred over globally remapping foreground tokens because a global remap could affect the sidebar, conversation content, editor, terminal, or dialogs. It is also preferred over cloning native controls into the injected skin because cloning would duplicate behavior and depend on unstable DOM structure.

## Visual Contract

- Keep the existing positions, spacing, hit areas, and control order.
- Use QQ blue `#245f91` for default menu text and action icons.
- Make nested SVG elements inherit `currentColor` so icons cannot retain a white native foreground.
- Use `#dceeff` as the hover background with a 6px corner radius.
- Use `#c7e3fa` for pressed, expanded, or selected states.
- Preserve a visible blue keyboard-focus outline.
- Use a muted blue-gray only for genuinely disabled controls.
- Do not add permanent borders or button chrome in the resting state.

## Selector and Isolation Strategy

Rules must be anchored to `html.codex-qq-skin[data-dream-shell="light"]` and the native top-bar/header region identified from the live Codex DOM. They may target buttons, menu triggers, labels, and SVG descendants only inside that region.

The implementation must not use broad selectors such as all `header button`, all `button`, all `svg`, or global foreground-token overrides. If the current Codex build exposes more than one top-level header, the implementation should add a renderer-managed marker class to the verified native top bar and scope CSS to that marker.

The marker, if needed, must be applied idempotently during the existing renderer synchronization pass and removed naturally when the injected skin is removed or the DOM node is replaced.

## Interaction and Accessibility

Native click handlers, menus, shortcuts, tooltips, and notification behavior remain owned by Codex. The skin changes presentation only.

Hover, active, expanded, and focus-visible states must remain distinguishable. The implementation must not set `pointer-events`, replace accessible names, alter tab order, or cover the native controls with the decorative Retro shell.

## Responsive Behavior

The same color contract applies at narrow widths. Existing overflow and responsive behavior remain unchanged; the skin must not force hidden menu entries back into view or increase the top-bar height.

## Testing

Automated tests will verify that:

1. Fixed-light top-bar controls receive the selected QQ blue foreground.
2. Nested SVG icons inherit the control foreground.
3. Hover and active/expanded states receive the selected pale-blue backgrounds.
4. Focus-visible retains an explicit outline.
5. Selectors are scoped to the skin's fixed-light native top bar.
6. No global button, SVG, or foreground-token rule is introduced.
7. Existing title penguin, native window controls, and task-surface tests continue to pass.

Manual verification will confirm that File, Edit, Search, Notifications, and Help are readable at rest and on hover without moving the controls or blocking their native actions.

## Non-Goals

- Redesigning or reordering the native top bar.
- Converting entries into permanently bordered buttons.
- Adding new commands.
- Changing the injected Retro QQ toolbar below the title bar.
- Modifying Codex window controls or the left-aligned penguin.
