import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import * as injector from "../scripts/injector.mjs";

const { codexProbeExpression } = injector;

function runProbe({ protocol = "app:", selectors = [] } = {}) {
  const present = new Set(selectors);
  return vm.runInNewContext(codexProbeExpression(), {
    location: { protocol },
    document: {
      querySelector(selector) {
        return present.has(selector) ? {} : null;
      },
    },
  });
}

test("Codex 26.727 main surface is accepted while its sidebar is not mounted", () => {
  const probe = runProbe({
    selectors: ['[data-app-shell-main-surface="default"]', '[role="main"]'],
  });

  assert.equal(probe.markers.shellData, true);
  assert.equal(probe.markers.sidebar, false);
  assert.equal(probe.codex, true);
});

test("auxiliary app pages and non-app origins are still rejected", () => {
  assert.equal(runProbe({ selectors: ['[role="main"]'] }).codex, false);
  assert.equal(runProbe({
    protocol: "https:",
    selectors: ['[data-app-shell-main-surface="default"]', '[role="main"]'],
  }).codex, false);
});

test("legacy and current marker families cannot cross-combine", () => {
  assert.equal(runProbe({
    selectors: ["main.main-surface", '[role="main"]'],
  }).codex, false);
  assert.equal(runProbe({
    selectors: [
      '[data-app-shell-main-surface="default"]',
      "aside.app-shell-left-panel",
    ],
  }).codex, false);
  assert.equal(runProbe({
    selectors: [
      "main.main-surface",
      "aside.app-shell-left-panel",
      '[role="main"]',
    ],
  }).codex, true);
});

test("verification accepts an injected current home layout without the legacy hero wrapper", () => {
  assert.equal(typeof injector.verificationPass, "function");
  assert.equal(injector.verificationPass({
    installed: true,
    version: "1.2.0",
    expectedVersion: "1.2.0",
    stylePresent: true,
    chromePresent: true,
    chromePointerEvents: "none",
    homePresent: true,
    suggestionsPresent: true,
    hero: null,
    cards: [{}, {}, {}, {}],
    composer: {},
    sidebar: {},
  }), true);
});
