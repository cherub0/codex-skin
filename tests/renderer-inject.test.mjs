import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const windowsRoot = path.resolve(here, "..");
const template = await fs.readFile(path.join(windowsRoot, "assets", "renderer-inject.js"), "utf8");
const css = await fs.readFile(path.join(windowsRoot, "assets", "qq-skin.css"), "utf8");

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
assert.doesNotMatch(
  css,
  /main\.main-surface\s*>\s*header\.app-header-tint\s*\{[^}]*\b(?:position|z-index)\s*:/,
  "The skin must preserve Codex's native fixed header so the side-panel toggle remains reachable.",
);

assert.match(
  css,
  /data-dream-shell="light"[^}]*main\.main-surface:not\(\.qq-skin-home-shell\)[\s\S]*?background:\s*#f7fbff\s*!important/,
  "The fixed light shell must paint the task surface light blue-white.",
);
assert.match(
  css,
  /html\.codex-qq-skin\[data-dream-shell="light"\]\[data-dream-three-pane="true"\]\s+main\.main-surface:not\(\.qq-skin-home-shell\)\s*\{\s*background:\s*#f7fbff\s*!important/,
  "The three-pane fixed light shell must retain the light-blue task surface after the cascade.",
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

console.log("PASS: QQ renderer template exposes required payload hooks and chrome IDs.");
