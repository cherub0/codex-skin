import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const windowsRoot = path.resolve(here, "..");
const template = await fs.readFile(path.join(windowsRoot, "assets", "renderer-inject.js"), "utf8");
const css = await fs.readFile(path.join(windowsRoot, "assets", "qq-skin.css"), "utf8");

function splitSelectorList(selectors) {
  const result = [];
  let depth = 0;
  let start = 0;

  for (let index = 0; index < selectors.length; index += 1) {
    if (selectors[index] === "(" || selectors[index] === "[") depth += 1;
    if (selectors[index] === ")" || selectors[index] === "]") depth -= 1;
    if (selectors[index] === "," && depth === 0) {
      result.push(selectors.slice(start, index));
      start = index + 1;
    }
  }

  result.push(selectors.slice(start));
  return result;
}

function isThreePanePrimaryTaskSurfaceSelector(selector) {
  if (!selector.startsWith("html.codex-qq-skin")) return false;
  if (!selector.includes('[data-dream-shell="light"]') || !selector.includes('[data-dream-three-pane="true"]')) return false;

  const taskSurfacePatterns = [
    /:is\(\s*main\.main-surface:not\(\.qq-skin-home-shell\)\s*,\s*\[data-app-shell-main-surface="default"\]:not\(\.qq-skin-home-shell\)\s*\)/,
    /main\.main-surface:not\(\.qq-skin-home-shell\)/,
    /\[data-app-shell-main-surface="default"\]:not\(\.qq-skin-home-shell\)/,
  ];
  const target = taskSurfacePatterns.map((pattern) => pattern.exec(selector)).find(Boolean);
  if (!target) return false;

  const rawSuffix = selector.slice(target.index + target[0].length);
  if (rawSuffix.trim() && rawSuffix.length !== rawSuffix.trimStart().length) return false;

  const suffix = rawSuffix.trim();
  if (suffix.startsWith("::")) return false;

  let depth = 0;
  for (let index = 0; index < suffix.length; index += 1) {
    if (suffix[index] === "(" || suffix[index] === "[") depth += 1;
    if (suffix[index] === ")" || suffix[index] === "]") depth -= 1;
    if (depth === 0 && (/\s/.test(suffix[index]) || ">+~".includes(suffix[index]))) return false;
  }

  return true;
}

function assertThreePaneFixedLightTaskSurfaceWins(stylesheet) {
  const backgrounds = [];

  for (const [, selectors, declarations] of stylesheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!splitSelectorList(selectors).some((selector) => isThreePanePrimaryTaskSurfaceSelector(selector.trim()))) continue;

    for (const [, property, value] of declarations.matchAll(/\b(background(?:-color)?)\s*:\s*([^;{}]+?)\s*!important\s*;/g)) {
      backgrounds.push({ property, value: value.trim() });
    }
  }

  assert.deepEqual(
    backgrounds,
    [{ property: "background", value: "#f7fbff" }],
    "The fixed-light three-pane primary task surface must have no competing background declaration.",
  );
}

for (const placeholder of [
  "__QQ_SKIN_CSS_JSON__",
  "__QQ_SKIN_ART_JSON__",
  "__QQ_SKIN_PET_JSON__",
  "__QQ_SKIN_RETRO_FRAME_JSON__",
  "__QQ_SKIN_QQ_AVATAR_JSON__",
  "__QQ_SKIN_THEME_JSON__",
  "__QQ_SKIN_VERSION_JSON__",
  "__QQ_SKIN_STYLE_REVISION_JSON__",
]) {
  assert.match(template, new RegExp(placeholder));
}

assert.match(template, /__CODEX_QQ_SKIN_STATE__/);
assert.match(template, /cleanup\s*=\s*\(\)\s*=>/);
assert.match(template, /codex-qq-skin-style/);
assert.match(template, /codex-qq-skin-retro-shell/);
assert.match(template, /codex-qq-skin-right-tray/);
assert.match(template, /codex-qq-skin-home-pet/);
assert.match(template, /root\.classList\.add\("codex-qq-skin"\)/);

assert.match(css, /:root\.codex-qq-skin/);
assert.match(css, /#codex-qq-skin-retro-shell/);
assert.match(css, /#codex-qq-skin-home-pet/);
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
assert.doesNotMatch(
  css,
  /main\.main-surface\s*>\s*header\.app-header-tint\s*\{[^}]*\b(?:position|z-index)\s*:/,
  "The skin must preserve Codex's native fixed header so the side-panel toggle remains reachable.",
);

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
assert.match(
  template,
  /const TOPBAR_UTILITY_CLASS\s*=\s*"qq-skin-native-topbar-utilities"/,
  "The renderer must expose a stable marker for the native top-bar utility group.",
);
assert.match(
  template,
  /const TOPBAR_UTILITY_LEFT\s*=\s*"--qq-skin-topbar-utility-left"[\s\S]*?const TOPBAR_UTILITY_TOP\s*=\s*"--qq-skin-topbar-utility-top"/,
  "The renderer must expose stable top-layer position variables.",
);
assert.match(
  template,
  /const clearNativeTopbarUtilities\s*=\s*\(active\s*=\s*null\)\s*=>[\s\S]*?hidePopover\(\)[\s\S]*?removeAttribute\("popover"\)/,
  "Cleanup must close the top-layer utility group without reparenting native DOM.",
);
assert.match(
  template,
  /const utilityButtons\s*=\s*\[\.\.\.document\.querySelectorAll\('button\[aria-label\]'\)\][\s\S]*?\.sort\([\s\S]*?\.slice\(0,\s*2\)/,
  "Utility discovery must keep the two leftmost aligned controls so scrolled content cannot join the group.",
);
assert.match(
  template,
  /syncRouteState[\s\S]*?syncNativeTopbarUtilities\(\)/,
  "Route synchronization must refresh the native utility placement.",
);
assert.match(
  template,
  /utilityBox\.width\s*>\s*160[\s\S]*?utilityBox\.height\s*>\s*64[\s\S]*?utilityGroup\.contains\(topbar\)/,
  "Utility discovery must reject broad or unsafe common ancestors.",
);
assert.match(
  template,
  /utilityGroup\.setAttribute\("popover",\s*"manual"\)[\s\S]*?utilityGroup\.showPopover\(\)/,
  "The original native utility group must enter the browser top layer without DOM reparenting.",
);
assert.match(
  template,
  /cleanup\s*=\s*\(\)\s*=>[\s\S]*?clearNativeTopbarUtilities\(\)/,
  "Skin cleanup must close and unmark the native utility group.",
);
assert.match(
  css,
  /\.qq-skin-native-topbar-utilities\s*\{[^}]*position:\s*fixed\s*!important[^}]*inset:\s*var\(--qq-skin-topbar-utility-top\)\s+auto\s+auto\s+var\(--qq-skin-topbar-utility-left\)\s*!important[^}]*pointer-events:\s*auto\s*!important/,
  "The top-layer utility group must consume measured coordinates and remain interactive.",
);
assert.match(
  css,
  /\.qq-skin-native-topbar-utilities\s+button\s*\{[^}]*color:\s*#245f91\s*!important/,
  "The measured search and priority controls must use the same QQ blue as the application menu.",
);
assert.match(
  css,
  /\.qq-skin-native-topbar-utilities\s+button:not\(:disabled\):hover\s*\{[^}]*background:\s*#dceeff\s*!important/,
  "The measured search and priority controls must keep the approved pale-blue hover surface.",
);
assert.match(
  css,
  /\.qq-skin-native-topbar-utilities\s+button:is\(\s*:active,\s*\[aria-expanded="true"\],\s*\[aria-pressed="true"\],\s*\[data-state="open"\]\s*\)\s*\{[^}]*background:\s*#c7e3fa\s*!important/,
  "Top-layer utility controls must retain an explicit active and expanded state.",
);
assert.match(
  css,
  /\.qq-skin-native-topbar-utilities\s+button:focus-visible\s*\{[^}]*outline:\s*2px\s+solid\s+#2e78b7\s*!important/,
  "Top-layer utility controls must retain a visible keyboard focus outline.",
);

assert.match(
  css,
  /data-dream-shell="light"[^}]*main\.main-surface:not\(\.qq-skin-home-shell\)[\s\S]*?background:\s*#f7fbff\s*!important/,
  "The fixed light shell must paint the task surface light blue-white.",
);
assert.match(
  css,
  /html\.codex-qq-skin\[data-dream-shell="light"\]\[data-dream-three-pane="true"\]\s+:is\(\s*main\.main-surface:not\(\.qq-skin-home-shell\),\s*\[data-app-shell-main-surface="default"\]:not\(\.qq-skin-home-shell\)\s*\)\s*\{[^}]*background:\s*#f7fbff\s*!important/,
  "The current stable Codex task surface must receive the fixed-light background.",
);
assert.match(
  css,
  /html\.codex-qq-skin\[data-dream-shell="light"\]\s+:is\(\s*main\.main-surface:not\(\.qq-skin-home-shell\),\s*\[data-app-shell-main-surface="default"\]:not\(\.qq-skin-home-shell\)\s*\)\s*\{[^}]*background:\s*#f7fbff\s*!important/,
  "The current stable Codex task surface must stay light without three-pane layout mode.",
);
for (const contract of [
  { selector: "\\[data-turn-key\\]", label: "conversation cards" },
  { selector: "\\[data-user-message-bubble=\"true\"\\]", label: "user bubbles" },
  { selector: "\\[class\\*=\"_markdown\"\\]", label: "current assistant markdown" },
  { selector: "\\.composer-surface-chrome", label: "composer" },
]) {
  assert.match(
    css,
    new RegExp(
      `data-dream-shell="light"[\\s\\S]*?:is\\(\\s*main\\.main-surface:not\\(\\.qq-skin-home-shell\\),\\s*` +
      `\\[data-app-shell-main-surface="default"\\]:not\\(\\.qq-skin-home-shell\\)\\s*\\)\\s+${contract.selector}`,
    ),
    `The current stable Codex task surface must receive fixed-light ${contract.label} treatment.`,
  );
}
assertThreePaneFixedLightTaskSurfaceWins(css);
assert.throws(
  () => assertThreePaneFixedLightTaskSurfaceWins(`${css}
html.codex-qq-skin[data-dream-shell="light"][data-dream-three-pane="true"]
  main.main-surface:not(.qq-skin-home-shell) {
  background: #111318 !important;
}
`),
  /must have no competing background declaration/,
  "The regression fixture must reject a later competing three-pane task-surface background.",
);
assert.throws(
  () => assertThreePaneFixedLightTaskSurfaceWins(`${css}
html.codex-qq-skin[data-dream-shell="light"][data-dream-three-pane="true"]
  main.main-surface:not(.qq-skin-home-shell):hover {
  background: #111318 !important;
}
`),
  /must have no competing background declaration/,
  "The regression fixture must reject a later, more-specific three-pane task-surface background.",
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
assert.match(
  css,
  /:is\(\s*\[data-content-search-unit-key\$=":assistant"\],\s*\[class\*="_markdown"\]\s*\)\s+pre\s*\{[^}]*background:\s*#111827\s*!important[^}]*color:\s*#eaf4ff\s*!important/,
  "Assistant preformatted technical containers must use the selected dark palette.",
);
assert.match(
  css,
  /:is\(\s*\[data-content-search-unit-key\$=":assistant"\],\s*\[class\*="_markdown"\]\s*\)\s+pre\s+code\s*\{[^}]*background:\s*transparent\s*!important[^}]*color:\s*inherit\s*!important/,
  "Code inside a dark preformatted container must inherit its technical palette.",
);
assert.match(
  css,
  /:not\(pre\)\s*>\s*code[\s\S]*?background:\s*#e8f2fb\s*!important[^}]*color:\s*#1d4c78\s*!important/,
  "Inline code must retain its light fixed-theme treatment.",
);
assert.match(
  css,
  /:is\(\s*main\.main-surface\s*,\s*\[data-app-shell-main-surface="default"\]\s*\)\s+\.thread-scroll-container \.bg-gradient-to-t\.from-token-main-surface-primary\s*\{[^}]*background:\s*transparent\s*!important/,
  "The current task surface must remove the native dark composer fades.",
);
assert.match(
  css,
  /data-dream-shell="light"[\s\S]*?\[data-pip-obstacle="thread-summary-panel"\]\s+\[class~="bg-token-dropdown-background"\]\s*\{[^}]*background:\s*#f8fcff\s*!important[^}]*color:\s*#17395f\s*!important/,
  "The current environment summary container and sticky headers must stay light and readable.",
);
assert.match(
  css,
  /data-dream-shell="light"[\s\S]*?:is\(\s*main\.main-surface:not\(\.qq-skin-home-shell\),\s*\[data-app-shell-main-surface="default"\]:not\(\.qq-skin-home-shell\)\s*\)\s+\[data-testid="subagent-activity-inline-group"\]\s*\{[^}]*color:\s*#315b82\s*!important/,
  "Subagent status rows on the current light task surface must use readable blue-gray text.",
);
assert.match(
  css,
  /\[data-local-conversation-item-target-ids\^="exec-"\]\s+\.group\\\/activity-header\s*\{[^}]*background:\s*#f3f8fd\s*!important/,
  "Command status headers must use a light auxiliary surface without changing expanded technical content.",
);
assert.match(
  css,
  /\[data-local-conversation-item-target-ids\^="exec-"\]\s+\.group\\\/activity-header\s*\{[^}]*--color-token-description-foreground:\s*#315b82[^}]*--color-token-conversation-summary-trailing:\s*#315b82[^}]*--color-token-conversation-body:\s*#315b82/,
  "File, edit, and command labels must remap native foreground tokens to readable blue-gray values.",
);
assert.doesNotMatch(
  css,
  /data-dream-shell="light"[^}]*main\.main-surface:not\(\.qq-skin-home-shell\)[^{]*\{[^}]*background:\s*(?:#111318|#000|black)/i,
  "The fixed light task surface must not regress to a black background.",
);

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

console.log("PASS: QQ renderer template exposes required payload hooks and chrome IDs.");
