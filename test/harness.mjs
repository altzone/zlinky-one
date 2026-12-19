/**
 * ZLinky One test harness (no framework, Node >= 20).
 *
 * - Defines a minimal customElements + window shim BEFORE importing the
 *   strategy module (the module self-registers at import time).
 * - Loads test/fixtures/*.json, builds a fake hass per fixture, calls the
 *   dashboard strategy's static generate(), then each nested view strategy's
 *   generate(), and asserts on the emitted config.
 * - Prints PASS/FAIL per fixture; exits non-zero on any failure.
 */
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// `python3` is a Microsoft Store stub on Windows; PYTHON overrides either default.
const PYTHON = (typeof process !== "undefined" && process.env && process.env.PYTHON) ||
  (typeof process !== "undefined" && process.platform === "win32" ? "python" : "python3");

/* ── customElements / window shim (BEFORE the module import) ─────────────── */
const registry = new Map();
globalThis.customElements = {
  define(name, cls) {
    registry.set(name, cls);
  },
  get(name) {
    return registry.get(name);
  },
  whenDefined(name) {
    if (registry.has(name)) return Promise.resolve(registry.get(name));
    return new Promise(() => {}); // never resolves — bounded wait must time out
  },
};
globalThis.window = globalThis;

/* ── v1.4 localStorage shim (in-memory; cleared before every generateAll so
 *    the N cache never leaks between fixtures — the cache key is per
 *    device_id and most fixtures share one). `throwingStorage` mimics a
 *    browser whose storage accessor throws. ─────────────────────────────── */
const memStorage = (() => {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    clear: () => m.clear(),
    get size() { return m.size; },
    keys: () => [...m.keys()],
  };
})();
const throwingStorage = {
  getItem() { throw new Error("SecurityError: storage disabled"); },
  setItem() { throw new Error("SecurityError: storage disabled"); },
};
globalThis.localStorage = memStorage;

const mod = await import("../dist/zlinky-dashboard.js");

/* ── helpers ─────────────────────────────────────────────────────────────── */
const here = dirname(fileURLToPath(import.meta.url));
const fixturesDir = join(here, "fixtures");

function makeHass(fixture) {
  const states = {};
  for (const [eid, s] of Object.entries(fixture.states)) {
    states[eid] = { entity_id: eid, state: s.state, attributes: s.attributes ?? {} };
  }
  return {
    states,
    user: { name: "Test" },
    localize: (k) => k,
    wsCalls: [],
    async callWS(msg) {
      this.wsCalls.push(msg);
      if (msg.type === "config/device_registry/list") return fixture.devices;
      if (msg.type === "config/entity_registry/list") return fixture.entity_registry;
      if (msg.type === "config/area_registry/list") return [];
      // v1.4 history shim: fixture.history = {entity_id: rows[]} (WS compressed
      // rows {s, lu}), "error" to fail the call, "hang" to never resolve
      // (timeout path), absent = empty history (no slot -> N = 0).
      if (msg.type === "history/history_during_period") {
        if (fixture.history === "error") throw new Error("history unavailable");
        if (fixture.history === "hang") return new Promise(() => {});
        const h = fixture.history ?? {};
        const out = {};
        for (const eid of msg.entity_ids ?? []) if (h[eid]) out[eid] = h[eid];
        return out;
      }
      // v1.4b energy/get_prefs shim: fixture.energy_prefs = object | "reject"
      // (default: {code:'not_found'} like a never-configured Energy
      // dashboard) | "timeout" (never resolves).
      if (msg.type === "energy/get_prefs") {
        if (fixture.energy_prefs === "timeout") return new Promise(() => {});
        if (!fixture.energy_prefs || fixture.energy_prefs === "reject") throw { code: "not_found", message: "No prefs" };
        return fixture.energy_prefs;
      }
      throw new Error(`unexpected callWS: ${msg.type}`);
    },
  };
}

/* ── v1.4b fetch / storage shims for the tariff grid ─────────────────────── */
// fix round 1 (CI time-bomb): every price assertion runs against a FROZEN copy of
// the grid (test/grid-frozen.json — never touched by tariffs.yml),
// injected through fetch / cache / `io.bundled`. The LIVE file is only checked
// for validity and for being in sync with the bundled block.
const GRID = JSON.parse(readFileSync(join(here, "grid-frozen.json"), "utf8"));
const GRID_LIVE = JSON.parse(readFileSync(join(here, "..", "tariffs", "fr-edf-tarif-bleu.json"), "utf8"));
/** fetch shim: mode = "ok" | "404" | "invalid_json" | "bad_schema" | "timeout" | "throw".
 *  The returned function records every call in `.calls` (spy). */
function makeFetch(mode, gridJson = GRID) {
  const fn = (url, init) => {
    fn.calls.push({ url, init });
    if (mode === "throw") return Promise.reject(new TypeError("Failed to fetch"));
    if (mode === "timeout") {
      return new Promise((_, rej) => init?.signal?.addEventListener("abort", () => rej(new Error("AbortError"))));
    }
    const body = mode === "ok" ? gridJson : mode === "bad_schema" ? { ...gridJson, schema: 2 } : null;
    return Promise.resolve({
      ok: mode !== "404",
      status: mode === "404" ? 404 : 200,
      json: () => (mode === "invalid_json" ? Promise.reject(new SyntaxError("Unexpected token")) : Promise.resolve(body)),
    });
  };
  fn.calls = [];
  return fn;
}
/** storage shim: "memory" | "throw" | "none" */
function makeStorage(mode = "memory") {
  if (mode === "none") return null;
  if (mode === "throw") return { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("QuotaExceeded"); } };
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _m: m };
}

/** v1.4: synthetic 3-day history in the WS compressed format. SINSTS is a
 *  step function sampled every 60 s (`sinstsAt(tMs)` -> VA), CCASN = the
 *  exact time-weighted mean of the ACTIVE power over each half-hour, i.e.
 *  P = √(S̄² − N²) with S̄ the mean VA of the slot, published `lag` ms after
 *  the slot end. `nOf(slotEnd)` -> the non-active VAR to bake into P. */
function synthHistory({ P, now, days = 3, sinstsAt, nOf, lag = 4 * 60 * 1000, slots }) {
  const S = 1.8e6;
  const start = now - days * 24 * 3600 * 1000;
  const sinsts = [];
  const sv = (t) => Math.round(sinstsAt(t));
  for (let t = start; t <= now; t += 60 * 1000) sinsts.push({ s: String(sv(t)), lu: t / 1000 });
  const ccasn = [];
  const firstEnd = Math.ceil(start / S) * S + S;
  let count = 0;
  for (let end = firstEnd; end + lag <= now; end += S) {
    if (slots !== undefined && count >= slots) break;
    // exact time-weighted mean of the step function over [end - S, end[
    let acc = 0;
    for (let t = end - S; t < end; t += 60 * 1000) acc += sv(t) * 60 * 1000;
    const sMean = acc / S;
    const n = nOf(end);
    const p = Math.sqrt(Math.max(0, sMean * sMean - n * n));
    ccasn.push({ s: String(Math.round(p)), lu: (end + lag) / 1000 });
    count++;
  }
  return { [`${P}sinsts`]: sinsts, [`${P}ccasn`]: ccasn };
}

function setDeps(deps) {
  registry.delete("mini-graph-card");
  registry.delete("plotly-graph");
  registry.delete("mushroom-template-card");
  registry.delete("mushroom-chips-card");
  registry.delete("card-mod");
  if (deps["mini-graph-card"]) registry.set("mini-graph-card", class {});
  if (deps["plotly-graph"]) registry.set("plotly-graph", class {});
  if (deps["mushroom-template-card"]) {
    // the mushroom bundle registers every mushroom card together; the
    // strategy probes mushroom-template-card and may then emit chips too
    registry.set("mushroom-template-card", class {});
    registry.set("mushroom-chips-card", class {});
  }
  if (deps["card-mod"]) registry.set("card-mod", class {});
}

/** Legacy v1.2 masonry group heading: a title-less markdown whose whole
 *  content is a single `## …` line (card-internal titles such as the Tempo
 *  hero "## Aujourd'hui : …" or the identity "## 🪪 …" stack are not). */
const isLegacyHeading = (c) =>
  c && c.type === "markdown" && !c.title && /^## [^\n{]+$/.test(c.content ?? "");

/** v1.3: the cards sitting directly in a view's card lists (masonry `cards`
 *  or each section's `cards`) — the level where group headings live. Titles
 *  nested inside a vertical-stack (identity card, Tempo cycle) travel with
 *  their stack and are card-internal, not group headings. */
function topLevelCards(view) {
  if (!view) return [];
  if (Array.isArray(view.cards)) return view.cards;
  return sectionsOf(view).flatMap((s) => (Array.isArray(s.cards) ? s.cards : []));
}

/** Legacy v1.2 group heading actually acting as one: a top-level `## ` markdown. */
const legacyGroupHeadings = (view) => topLevelCards(view).filter(isLegacyHeading);

/** v1.3: heading texts of a generated view — heading cards (sections) or
 *  the legacy `## ` markdown headings (must be absent since v1.3). */
function headings(view) {
  return topLevelCards(view)
    .map((c) => (c.type === "heading" ? c.heading : isLegacyHeading(c) ? c.content.slice(3) : null))
    .filter(Boolean);
}

/** v1.3: the `sections` of a generated view (throws a readable failure when
 *  the view is not in the sections layout). */
function sectionsOf(view) {
  return view && view.type === "sections" && Array.isArray(view.sections) ? view.sections : [];
}

const isCaption = (c) => c && c.type === "markdown" && /💡/.test(c.content ?? "") && !c.title;

/** v1.2: recursively collect every card_mod style string. */
function collectCardModStyles(node, out = []) {
  if (Array.isArray(node)) {
    for (const v of node) collectCardModStyles(v, out);
  } else if (node && typeof node === "object") {
    if (node.card_mod && typeof node.card_mod.style === "string") out.push(node.card_mod.style);
    for (const v of Object.values(node)) collectCardModStyles(v, out);
  }
  return out;
}

/** Recursively collect all card objects (anything with a `type` key) from a config. */
function collectCards(node, out = []) {
  if (Array.isArray(node)) {
    for (const v of node) collectCards(v, out);
  } else if (node && typeof node === "object") {
    if (typeof node.type === "string") out.push(node);
    for (const v of Object.values(node)) collectCards(v, out);
  }
  return out;
}

/** Recursively collect every `entity:` value (plus flat string entries of
 *  `entities:` arrays), with its owning object for context. */
function collectEntityRefs(node, out = []) {
  if (Array.isArray(node)) {
    for (const v of node) collectEntityRefs(v, out);
  } else if (node && typeof node === "object") {
    if ("entity" in node && typeof node.entity !== "object") out.push({ owner: node, entity: node.entity });
    if (Array.isArray(node.entities)) {
      for (const e of node.entities) if (typeof e === "string") out.push({ owner: node, entity: e });
    }
    for (const v of Object.values(node)) collectEntityRefs(v, out);
  }
  return out;
}

function viewClassFor(type) {
  const tag = type.replace(/^custom:/, "ll-strategy-view-");
  const cls = customElements.get(tag);
  if (!cls) throw new Error(`no view strategy registered for ${type} (${tag})`);
  return cls;
}

/* ── tiny assertion collector ────────────────────────────────────────────── */
let failures = [];
let checks = 0;
function assert(cond, msg) {
  checks++;
  if (!cond) failures.push(msg);
}

/** Generate the dashboard + every nested strategy view; return
 *  { dash, viewConfigs: Map(path -> generated view config), allCards, allRefs }.
 */
async function generateAll(fixture) {
  setDeps(fixture.deps ?? {});
  memStorage.clear();
  // v1.4b: per-fixture network / storage (default: repository unreachable,
  // memory storage) — restored after the run.
  const prevFetch = globalThis.fetch;
  const prevStorage = globalThis.localStorage;
  globalThis.fetch = makeFetch(fixture.fetch ?? "404");
  globalThis.localStorage = fixture.storage ? makeStorage(fixture.storage) : memStorage;
  try {
    return await generateAllInner(fixture);
  } finally {
    globalThis.fetch = prevFetch;
    globalThis.localStorage = prevStorage;
  }
}
async function generateAllInner(fixture) {
  const hass = makeHass(fixture);
  // dep_wait_ms: 50 keeps the run fast when a dep is absent (the shim's
  // whenDefined never resolves, so absent deps otherwise cost the full
  // 2500 ms bounded wait per fixture); fixtures may still override it.
  const dash = await mod.ZlinkyDashboardStrategy.generate(
    // v2.0: `own_cards: false` keeps every pre-2.0 assertion on the v1
    // assembly of third-party cards; the v2 block opts back in per fixture.
    { type: "custom:zlinky", dep_wait_ms: 50, own_cards: false, ...(fixture.config ?? {}) }, hass);
  const viewConfigs = new Map();
  for (const view of dash.views) {
    if (view.strategy) {
      const cls = viewClassFor(view.strategy.type);
      viewConfigs.set(view.path, await cls.generate(view.strategy, hass));
    } else {
      viewConfigs.set(view.path, { cards: view.cards ?? [] });
    }
  }
  const everything = [dash, ...viewConfigs.values()];
  if (process.env.ZL_DUMP && process.env.ZL_DUMP === fixture.__name) {
    const v = process.env.ZL_DUMP_VIEW;
    console.log(JSON.stringify(v ? viewConfigs.get(v) : Object.fromEntries(viewConfigs), null, 1));
    console.log("PRICING", JSON.stringify(dash.views[0]?.strategy?.discovery?.pricing));
    process.exit(0);
  }
  return {
    hass,
    dash,
    viewConfigs,
    allCards: collectCards([...viewConfigs.values()]),
    allRefs: collectEntityRefs([...viewConfigs.values()]),
  };
}

/* ── invariants asserted on EVERY fixture ────────────────────────────────── */
function commonAssertions(name, fixture, gen) {
  const { hass, allCards, allRefs } = gen;

  // 0. D5: every mini-graph-card carries an explicit line_width <= 2 (the
  //    card default is 5 — a heavy stroke).
  for (const c of allCards.filter((c) => c.type === "custom:mini-graph-card")) {
    assert(Number.isFinite(c.line_width) && c.line_width <= 2,
      `${name}: mini-graph-card "${c.name}" must set line_width <= 2 (got ${c.line_width})`);
  }

  // 1. Every entity reference resolves to a real state (except Plotly's
  //    synthetic entity:"" traces, which must carry their own x/y data).
  for (const { owner, entity } of allRefs) {
    if (entity === "") {
      assert("x" in owner && "y" in owner, `${name}: empty entity ref without synthetic x/y data`);
      continue;
    }
    assert(
      typeof entity === "string" && hass.states[entity],
      `${name}: unresolved entity reference "${entity}" in a ${owner.type ?? "?"} card/trace`
    );
  }

  // 2. Never emit a custom:X card whose element is absent.
  for (const card of allCards) {
    if (card.type.startsWith("custom:")) {
      assert(
        customElements.get(card.type.slice("custom:".length)) ||
          (mod.OWN_CARD_TAGS ?? []).includes(card.type.slice("custom:".length)), // v2.0: the module ships these itself
        `${name}: emitted ${card.type} but the element is not defined`
      );
    }
  }

  // 3. Statistics-based configs only on entities WITH a state_class.
  const sc = (eid) => hass.states[eid]?.attributes?.state_class;
  for (const card of allCards) {
    if (card.type === "statistic" || card.type === "statistics-graph") {
      const ents = card.type === "statistic" ? [card.entity] : card.entities;
      for (const e of ents) {
        const eid = typeof e === "string" ? e : e.entity;
        assert(sc(eid), `${name}: ${card.type} card on ${eid} which has no state_class`);
      }
    }
    if (card.type === "custom:plotly-graph") {
      for (const tr of card.entities ?? []) {
        if (tr.statistic) {
          assert(sc(tr.entity), `${name}: plotly trace uses statistic:${tr.statistic} on ${tr.entity} (no state_class)`);
        }
      }
    }
  }

  // 4. v1.2 hard invariant: card-mod absent (or forced off) -> NO card_mod
  //    key anywhere in the serialized views.
  const cardModPresent = !!(fixture.deps ?? {})["card-mod"] && fixture.config?.use_card_mod !== false;
  if (!cardModPresent) {
    assert(!JSON.stringify([...gen.viewConfigs.values()]).includes('"card_mod"'),
      `${name}: a card_mod key was emitted while card-mod is absent/disabled`);
  }

  // 5. v1.2 Jinja budget: ≤2 templated card_mod styles per generated view.
  for (const [path, vc] of gen.viewConfigs) {
    const templated = collectCardModStyles(vc).filter((s) => s.includes("{%")).length;
    assert(templated <= 2, `${name}: view "${path}" has ${templated} Jinja card_mod styles (budget is 2)`);
  }
}

/* ── per-fixture expectations ────────────────────────────────────────────── */
const EXPECTATIONS = {
  "mono-tempo-real": async (fixture, gen) => {
    const { hass, dash, viewConfigs, allCards } = gen;
    const P = "sensor.compteur_electrique_";

    assert(dash.views.map((v) => v.path).join(",") === "apercu,puissance,energie,compteur",
      `mono-tempo-real: unexpected view list ${dash.views.map((v) => v.path)}`);
    assert(!dash.views.some((v) => v.path === "phases"), "mono-tempo-real: mono install must not get a Phases view");

    // discovery internals
    const d = dash.views[0].strategy.discovery;
    assert(d.device_id === "f8afa3980a1b2c3d4e5f60718293a4b5",
      `mono-tempo-real: picked device ${d.device_id} — the disabled ZHA twin must be skipped`);
    assert(d.powerEntity === `${P}sinsts`, `mono-tempo-real: powerEntity=${d.powerEntity}, expected ${P}sinsts`);
    assert(d.tariff === "tempo", `mono-tempo-real: tariff=${d.tariff}`);
    assert(d.isTri === false && d.isStandard === true, "mono-tempo-real: mono/standard flags wrong");
    assert(d.map.current_summ_delivered === `${P}east`, "mono-tempo-real: EAST not resolved via unique_id");
    assert(d.map.current_tier6_summ_delivered === `${P}easf06`, "mono-tempo-real: EASF06 not resolved");
    assert(d.map.status_register === `${P}status_register`, "mono-tempo-real: STGE not resolved");
    assert(d.prefVA === 6000, `mono-tempo-real: prefVA=${d.prefVA}`);

    // overview: v1.3 (B2) — the gauge stays even with mushroom; the big
    // number is a complement (thresholds 60 % / 85 % of 6000 = 3600 / 5100)
    const ov = viewConfigs.get("apercu");
    const gauge = collectCards(ov).find((c) => c.type === "gauge");
    assert(gauge && gauge.max === 6000 && gauge.severity.yellow === 3600 && gauge.severity.red === 5100 && gauge.needle === true,
      "mono-tempo-real: gauge must stay in the hero with mushroom present (max 6000, 3600/5100)");
    const big = collectCards(ov).find(
      (c) => c.type === "custom:mushroom-template-card" && c.icon === "mdi:flash" && c.entity === `${P}sinsts`);
    assert(big && big.primary.includes("'≈ ' ~") && big.primary.includes("~ ' W')") && big.primary.endsWith("else '—' }}") && big.secondary.includes("VA · ") &&
      big.multiline_secondary === true &&
      big.icon_color.includes("5100") && big.icon_color.includes("3600") &&
      big.color === big.icon_color && big.secondary.includes("6 kVA") && big.secondary.includes("marge"),
      "mono-tempo-real: big-number now-power card missing/wrong (v1.4: ≈ W primary, VA + share-of-contract secondary, thresholds 3600/5100)");
    const statCards = collectCards(ov).filter((c) => c.type === "statistic");
    assert(statCards.length >= 2 && statCards.every((c) => c.entity === `${P}east`),
      "mono-tempo-real: today/month statistic cards on EAST missing");
    // v1.1: RTE Tempo discovered and used as the Tempo source of truth
    assert(d.rte && d.rte.present === true && d.rte.prefix === "rte_tempo",
      `mono-tempo-real: RTE Tempo not discovered (${JSON.stringify(d.rte)})`);
    assert(d.rte.entities.couleur === "sensor.rte_tempo_couleur_actuelle" &&
      d.rte.entities.hc === "binary_sensor.rte_tempo_heures_creuses" &&
      d.rte.entities.joursPlaces.rouge === "sensor.rte_tempo_cycle_jours_deja_places_rouge",
      "mono-tempo-real: RTE Tempo entity map incomplete");

    // v1.1: mushroom hero row — Aujourd'hui + Demain + live HC/HP chip
    const ovCards = collectCards(ov);
    const mushrooms = ovCards.filter((c) => c.type === "custom:mushroom-template-card");
    const heroToday = mushrooms.find((c) => c.entity === "sensor.rte_tempo_couleur_actuelle");
    assert(heroToday && /Aujourd/.test(heroToday.primary) &&
      heroToday.secondary.includes("couleur_actuelle_visuel") &&
      /'blue'/.test(heroToday.icon_color) && /'red'/.test(heroToday.icon_color),
      "mono-tempo-real: mushroom 'Aujourd'hui' hero card missing/wrong");
    const heroTomorrow = mushrooms.find((c) => c.entity === "sensor.rte_tempo_prochaine_couleur");
    assert(heroTomorrow && /Demain/.test(heroTomorrow.primary) &&
      /badge_icon/.test(Object.keys(heroTomorrow).join(",")) &&
      heroTomorrow.badge_icon.includes("not in"),
      "mono-tempo-real: mushroom 'Demain' hero card missing its unknown-badge");
    const chip = mushrooms.find((c) => c.entity === "binary_sensor.rte_tempo_heures_creuses");
    assert(chip && chip.secondary.includes("heures_creuses_changement") &&
      chip.secondary.includes("strftime('%H:%M')") && !chip.secondary.includes("time_until"),
      "mono-tempo-real: HC/HP chip must show the next switch as a language-neutral local time");
    // fix round 1: 'Aujourd'hui' secondary guarded like 'Demain' (no raw
    // 'unavailable unavailable' during HA restart / RTE API outage)
    assert(heroToday.secondary.includes("in ['bleu', 'blanc', 'rouge']"),
      "mono-tempo-real: 'Aujourd'hui' secondary must guard unknown/unavailable states");
    // fix round 1: mushroom contract card derives its tempo color from LTARF
    const contract = mushrooms.find((c) => c.icon === "mdi:transmission-tower");
    assert(contract && /'BLEU' in l/.test(contract.icon_color ?? "") && /'ROUGE' in l/.test(contract.icon_color ?? ""),
      "mono-tempo-real: contract card icon_color must derive the Tempo color from LTARF");
    // fix round 1 v1.2: PREF 'unavailable' must not render "(unavailable kVA)"
    assert(contract && /is_number %} \(\{\{ states\('[^']*pref'\) \}\} kVA\)\{% endif %\}/.test(contract.secondary ?? ""),
      "mono-tempo-real: contract kVA suffix must be is_number-guarded");
    // STGE fallback stays available (details full decode still decodes it)
    assert(!ovCards.some((c) => c.type === "markdown" && /tempo\[/.test(c.content ?? "")),
      "mono-tempo-real: STGE J/J+1 badge should be replaced by the RTE hero");

    // v1.2 records row: exactly two mdi:trophy* mushroom cards, % of the baked
    // prefVA literal (1690 VA / 6000 VA -> 28 %)
    const trophies = ovCards.filter(
      (c) => c.type === "custom:mushroom-template-card" && /^mdi:trophy/.test(c.icon ?? ""));
    assert(trophies.length === 2, `mono-tempo-real: expected exactly 2 trophy cards, got ${trophies.length}`);
    const peakToday = trophies.find((c) => c.icon === "mdi:trophy");
    assert(peakToday && peakToday.entity === `${P}smaxsn` &&
      peakToday.secondary.includes(`{% set v = states('${P}smaxsn') %}`) && peakToday.secondary.includes("(v | float(0)) / 6000") &&
      peakToday.secondary.includes("{% if is_number(v) %}") && peakToday.icon_color.includes("'grey' if not is_number(v)") &&
      peakToday.secondary.includes("| round") &&
      /Pic du jour/.test(peakToday.secondary) && peakToday.secondary.includes("6 kVA"),
      "mono-tempo-real: today's peak card must compute % against the 6000 VA literal");
    assert(peakToday && peakToday.icon_color.includes("pct < 50") && peakToday.icon_color.includes("pct < 80"),
      "mono-tempo-real: peak icon_color must use the 50/80 % thresholds");
    // rounding semantics sanity for the fixture values: 1690/6000 -> 28 %
    assert(Math.round(100 * Number(hass.states[`${P}smaxsn`].state) / 6000) === 28,
      "mono-tempo-real: expected fixture peak percentage to round to 28");
    const peakYesterday = trophies.find((c) => c.icon === "mdi:trophy-outline");
    assert(peakYesterday && peakYesterday.entity === `${P}smaxsn_1` && /Pic d'hier/.test(peakYesterday.secondary),
      "mono-tempo-real: yesterday's peak card missing/wrong");

    // v1.3 section headings (heading cards) + fr explanation captions everywhere
    const ovJson = JSON.stringify(ov);
    const ovHeads = headings(ov);
    assert(ovHeads.join("|") === "Ma puissance|Mon tarif|Mon énergie|Mon compteur",
      `mono-tempo-real: overview headings wrong/ordered wrong: ${ovHeads.join("|")}`);
    assert(!collectCards(ov).some(isLegacyHeading), "mono-tempo-real: no `## ` markdown group heading may remain in the overview");
    for (const s of ["La couleur Tempo décide du prix", "depuis minuit", "ce que voit le disjoncteur",
                     "colorée selon votre abonnement", "plus forte puissance appelée", "registre de statut"]) {
      assert(ovJson.includes(s), `mono-tempo-real: overview caption "${s}…" missing`);
    }
    for (const s of ["surtension, dépassement", "les bosses", "8 relais virtuels pilotables"]) {
      assert(!ovJson.includes(s), `mono-tempo-real: retired v1.2 caption "${s}…" still in the overview`);
    }
    // card-mod is ABSENT in this fixture -> captions are the italic fallback,
    // and the deps warning names card-mod
    assert(ovJson.includes("*💡"), "mono-tempo-real: captions must fall back to italic markdown without card-mod");
    assert(ovCards.some((c) => c.type === "markdown" && /card-mod/.test(c.content ?? "")),
      "mono-tempo-real: deps warning must list card-mod when absent");

    // power view: no statistics-based ghost on SINSTS (no state_class)
    const pow = viewConfigs.get("puissance");
    const plotlyPow = collectCards(pow).find((c) => c.type === "custom:plotly-graph");
    assert(plotlyPow, "mono-tempo-real: plotly load curve missing");
    for (const tr of plotlyPow.entities) {
      assert(!tr.statistic, `mono-tempo-real: SINSTS has no state_class, trace must not use statistic (got ${tr.statistic})`);
    }
    // v1.3 power view: Conso live first, standalone CCASN sparkline dropped
    // (mono), group headings, captions
    const powJson = JSON.stringify(pow);
    assert(!collectCards(pow).some((c) => c.name === "Consommation moyenne par demi-heure"),
      "mono-tempo-real: the standalone CCASN sparkline must be dropped in mono (CCASN is a Conso live trace)");
    assert(headings(pow).join("|") === "En direct|Ma puissance réelle|Qualité du réseau|Mes records",
      `mono-tempo-real: power view headings wrong: ${headings(pow).join("|")}`);
    for (const s of ["trait plein", "Charge moyenne 30 min", "ampères", "230 V", "PCOUP pour savoir"]) {
      assert(powJson.includes(s), `mono-tempo-real: power view heading/caption "${s}…" missing`);
    }

    // v1.2 energy view: group headings + tariff-aware captions
    const enJson = JSON.stringify(viewConfigs.get("energie"));
    assert(headings(viewConfigs.get("energie")).join("|") === "Jour par jour|Mois par mois|Mes coûts",
      `mono-tempo-real: energy view headings wrong: ${headings(viewConfigs.get("energie")).join("|")}`);
    for (const s of ["découpée par couleur et période", "Chaque barre = un mois", "pas une facture"]) {
      assert(enJson.includes(s), `mono-tempo-real: energy view heading/caption "${s}…" missing`);
    }

    // energy view: TEMPO stacks EASF01-06 with statistic: sum
    const en = viewConfigs.get("energie");
    const daily = collectCards(en).find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "31d");
    assert(daily, "mono-tempo-real: daily plotly energy card missing");
    const ids = daily.entities.map((t) => t.entity);
    for (let n = 1; n <= 6; n++) {
      assert(ids.includes(`${P}easf0${n}`), `mono-tempo-real: TEMPO daily bars missing EASF0${n}`);
    }
    assert(daily.entities.every((t) => t.statistic === "sum" && t.period === "day"),
      "mono-tempo-real: EASF traces should use statistic:sum/period:day (state_class present)");
    assert(daily.entities.every((t) => JSON.stringify(t.filters).includes("delta")),
      "mono-tempo-real: EASF traces must apply the delta filter");
    assert(daily.layout.barmode === "stack", "mono-tempo-real: daily energy bars must be stacked");
    const names = daily.entities.map((t) => t.name);
    assert(names.includes("HC Bleu") && names.includes("HP Rouge"), `mono-tempo-real: tempo trace names wrong: ${names}`);

    // details view: STGE full decode (kept as cross-check) + v1.1 pedagogic cards
    const det = viewConfigs.get("compteur");
    const detCards = collectCards(det);
    const stge = detCards.find((c) => c.type === "markdown" && /STGE/.test(c.title ?? ""));
    assert(stge && stge.content.includes("int(base=16"), "mono-tempo-real: STGE decode markdown missing");

    // v1.1 identity card: mushroom template cards with explanations
    const idPrm = detCards.find((c) => c.type === "custom:mushroom-template-card" && c.entity === `${P}site_id`);
    assert(idPrm && /PRM/.test(idPrm.primary) && /point de livraison/i.test(idPrm.secondary) &&
      idPrm.multiline_secondary === true,
      "mono-tempo-real: identity PRM card must carry its human explanation");
    const idPref = detCards.find((c) => c.type === "custom:mushroom-template-card" && c.entity === `${P}pref`);
    assert(idPref && /PREF/.test(idPref.primary) && /kVA/.test(idPref.secondary) && /contrat/i.test(idPref.secondary),
      "mono-tempo-real: identity PREF card must explain the subscribed power");
    for (const prop of ["east", "vtic", "relais", "pcoup", "meter_serial_number"]) {
      assert(detCards.some((c) => c.type === "custom:mushroom-template-card" && (c.entity ?? "").endsWith(`_${prop}`)),
        `mono-tempo-real: identity card missing the ${prop} field`);
    }

    // v1.1 Tempo cycle: days placed / quota per color + next reset
    const cycleRouge = detCards.find(
      (c) => c.type === "custom:mushroom-template-card" && c.entity === "sensor.rte_tempo_cycle_jours_deja_places_rouge");
    assert(cycleRouge && cycleRouge.secondary.includes("/ 22") && cycleRouge.icon_color === "red",
      "mono-tempo-real: red cycle counter (quota 22) missing/wrong");
    const cycleBleu = detCards.find(
      (c) => c.type === "custom:mushroom-template-card" && c.entity === "sensor.rte_tempo_cycle_jours_deja_places_bleu");
    assert(cycleBleu && cycleBleu.secondary.includes("/ 300") && cycleBleu.icon_color === "blue",
      "mono-tempo-real: blue cycle counter (quota 300) missing/wrong");
    const cycleReset = detCards.find(
      (c) => c.type === "custom:mushroom-template-card" && c.entity === "sensor.rte_tempo_cycle_prochaine_reinitialisation");
    assert(cycleReset && cycleReset.secondary.includes("strftime('%d/%m/%Y')") &&
      !cycleReset.secondary.includes("time_until"),
      "mono-tempo-real: cycle reset card must show the reset date (no English time_until)");
    // fix round 1: unknown counters render '—', never a fake '0 / 300'
    assert(cycleBleu.secondary.includes("is_number") && cycleBleu.secondary.includes("—"),
      "mono-tempo-real: cycle counters must show '—' when the sensor is unknown");

    // v1.1 prices table: all 6 tempo prices, current period highlighted from RTE
    const prices = detCards.find((c) => c.type === "markdown" && /tarifs|prices/i.test(c.title ?? ""));
    assert(prices, "mono-tempo-real: 'Mes tarifs' table missing");
    // fix round 1: prices are locale-formatted (fr comma, 4 decimals; subscription 2 decimals)
    for (const v of ["| 0,1296 |", "| 0,1609 |", "| 0,1486 |", "| 0,1894 |", "| 0,1568 |", "| 0,7562 |", "**12,86**"]) {
      assert(prices && prices.content.includes(v), `mono-tempo-real: price ${v} missing from the table`);
    }
    assert(prices && !/\| \d+\.\d+ \|/.test(prices.content), "mono-tempo-real: fr table must not contain raw dotted numbers");
    assert(prices && prices.content.includes("is_state('binary_sensor.rte_tempo_heures_creuses'") &&
      prices.content.includes("couleur_actuelle") && prices.content.includes("**⚡"),
      "mono-tempo-real: prices table must highlight the current period from RTE Tempo");

    // v1.1 records: SMAXSN / SMAXSN-1 as % of PREF with explanation
    const rec = detCards.find((c) => c.type === "markdown" && /SMAXSN/.test(c.content ?? ""));
    assert(rec && rec.content.includes(`states('${P}smaxsn')`) && rec.content.includes(`states('${P}smaxsn_1')`) &&
      rec.content.includes("100 *") && /puissance souscrite|subscribed power/.test(rec.content),
      "mono-tempo-real: pedagogic SMAXSN records card missing % of PREF");

    // deps present -> custom cards used
    assert(allCards.some((c) => c.type === "custom:mini-graph-card"), "mono-tempo-real: mini-graph cards expected");
    assert(allCards.some((c) => c.type === "custom:plotly-graph"), "mono-tempo-real: plotly cards expected");
    // thin strokes (user 2026-09-02): every mini-graph-card sets line_width <= 2 (the card default, 5, is heavy)
    for (const c of allCards.filter((c) => c.type === "custom:mini-graph-card")) {
      assert(typeof c.line_width === "number" && c.line_width <= 2,
        `mono-tempo-real: mini-graph '${c.name}' must set line_width <= 2 (got ${c.line_width})`);
    }
  },

  "mono-tempo-nodeps": async (fixture, gen) => {
    const { viewConfigs, allCards } = gen;
    assert(!allCards.some((c) => c.type === "custom:mini-graph-card"),
      "mono-tempo-nodeps: custom:mini-graph-card emitted while absent");
    assert(!allCards.some((c) => c.type === "custom:plotly-graph"),
      "mono-tempo-nodeps: custom:plotly-graph emitted while absent");
    assert(!allCards.some((c) => c.type.startsWith("custom:")),
      "mono-tempo-nodeps: no custom card at all should be emitted");
    // warning card names both missing cards
    const ov = viewConfigs.get("apercu");
    const warn = collectCards(ov).find(
      (c) => c.type === "markdown" && /mini-graph-card/.test(c.content) && /Plotly/.test(c.content)
    );
    assert(warn, "mono-tempo-nodeps: missing-dependencies warning card not found on overview");
    // energy fallback: built-in statistics-graph (EASF have state_class)
    const en = viewConfigs.get("energie");
    const sg = collectCards(en).find((c) => c.type === "statistics-graph");
    assert(sg && sg.stat_types.includes("change") && sg.chart_type === "bar" &&
      sg.entities.includes("sensor.compteur_electrique_easf01"),
      "mono-tempo-nodeps: statistics-graph fallback for energy missing/incomplete");
    // load curve fallback: history-graph
    const pow = viewConfigs.get("puissance");
    assert(collectCards(pow).some((c) => c.type === "history-graph"),
      "mono-tempo-nodeps: history-graph fallback for the load curve missing");
    // cost needs plotly -> warning, no cost card
    assert(collectCards(en).some((c) => c.type === "markdown" && /Plotly/.test(c.content)),
      "mono-tempo-nodeps: cost-needs-plotly note missing");
    // v1.1: RTE present but mushroom absent -> markdown hero + tile HC/HP chip,
    // and strictly zero mushroom cards.
    assert(!allCards.some((c) => c.type.startsWith("custom:mushroom")),
      "mono-tempo-nodeps: mushroom card emitted while mushroom is absent");
    const heroMd = collectCards(ov).find(
      (c) => c.type === "markdown" && /couleur_actuelle/.test(c.content ?? "") && /Demain/.test(c.content ?? ""));
    assert(heroMd, "mono-tempo-nodeps: markdown fallback hero (RTE, no mushroom) missing");
    assert(collectCards(ov).some((c) => c.type === "tile" && c.entity === "binary_sensor.rte_tempo_heures_creuses"),
      "mono-tempo-nodeps: tile fallback for the HC/HP chip missing");
    // deps warning now also names mushroom (and, v1.2, card-mod)
    assert(collectCards(ov).some((c) => c.type === "markdown" && /[Mm]ushroom/.test(c.content ?? "")),
      "mono-tempo-nodeps: missing-mushroom hint absent from the deps warning");
    assert(collectCards(ov).some((c) => c.type === "markdown" && /card-mod/.test(c.content ?? "")),
      "mono-tempo-nodeps: missing-card-mod hint absent from the deps warning");
    // v1.2: no mushroom -> gauge fallback + pedagogic records markdown on overview
    assert(collectCards(ov).some((c) => c.type === "gauge"),
      "mono-tempo-nodeps: gauge fallback expected when mushroom is absent");
    // fix round 1 v1.2: the gauge fallback must still carry the expl.sinsts
    // explanation (as an italic caption — no mushroom secondary to host it)
    assert(collectCards(ov).some((c) => c.type === "markdown" &&
      /ce que voit le disjoncteur/.test(c.content ?? "")),
      "mono-tempo-nodeps: watts/gauge caption expected under the gauge fallback");
    const ovRec = collectCards(ov).find((c) => c.type === "markdown" && /SMAXSN/.test(c.content ?? ""));
    assert(ovRec && ovRec.content.includes("100 *"),
      "mono-tempo-nodeps: pedagogic SMAXSN markdown fallback expected on overview");
    // captions degrade to plain italic markdown without card-mod
    assert(JSON.stringify(ov).includes("*💡"),
      "mono-tempo-nodeps: italic caption fallback missing");
  },

  "mono-tempo-no-rte": async (fixture, gen) => {
    const { dash, viewConfigs, allCards } = gen;
    const P = "sensor.compteur_electrique_";
    const d = dash.views[0].strategy.discovery;
    // RTE absent -> STGE stays the Tempo source (v1.0 badge), mushroom absent
    // -> built-in fallbacks only.
    assert(d.rte && d.rte.present === false, `mono-tempo-no-rte: rte.present=${d.rte && d.rte.present}`);
    assert(d.tariff === "tempo", `mono-tempo-no-rte: tariff=${d.tariff}`);
    assert(!allCards.some((c) => c.type.startsWith("custom:mushroom")),
      "mono-tempo-no-rte: mushroom card emitted while mushroom is absent");
    assert(!JSON.stringify(allCards).includes("rte_tempo"),
      "mono-tempo-no-rte: an RTE Tempo entity leaked into the emitted config");

    // overview: STGE-decoded badge fallback (v1.0 behavior)
    const ov = viewConfigs.get("apercu");
    const badge = collectCards(ov).find((c) => c.type === "markdown" && /Demain|Tomorrow/.test(c.content ?? ""));
    assert(badge && badge.content.includes(`states('${P}status_register')`),
      "mono-tempo-no-rte: STGE fallback badge missing/does not decode STGE");

    // details: cycle section must NOT exist (rte absent), identity + prices fall back
    const det = viewConfigs.get("compteur");
    const detCards = collectCards(det);
    assert(!detCards.some((c) => /cycle Tempo|Tempo cycle/i.test(c.title ?? "") || /jours placés|days placed/.test((c.content ?? "") + (c.secondary ?? ""))),
      "mono-tempo-no-rte: Tempo cycle section must only exist with RTE Tempo");
    const idMd = detCards.find((c) => c.type === "markdown" && /identité|identity/i.test(c.title ?? ""));
    assert(idMd && idMd.content.includes(`states('${P}site_id')`) && /point de livraison/i.test(idMd.content),
      "mono-tempo-no-rte: markdown identity fallback must keep the explanations");
    const prices = detCards.find((c) => c.type === "markdown" && /tarifs|prices/i.test(c.title ?? ""));
    assert(prices && prices.content.includes("0,7562") &&
      prices.content.includes(`states('${P}current_price')`) && prices.content.includes("**⚡"),
      "mono-tempo-no-rte: prices table must highlight the current period from LTARF");
    const rec = detCards.find((c) => c.type === "markdown" && /SMAXSN/.test(c.content ?? ""));
    assert(rec && rec.content.includes("100 *"),
      "mono-tempo-no-rte: pedagogic SMAXSN card missing");
  },

  "tri-hchp-synthetic": async (fixture, gen) => {
    const { dash, viewConfigs } = gen;
    const P = "sensor.linky_tri_";
    assert(dash.views.map((v) => v.path).join(",") === "apercu,puissance,phases,energie,compteur",
      `tri-hchp-synthetic: unexpected view list ${dash.views.map((v) => v.path)}`);
    const d = dash.views[0].strategy.discovery;
    assert(d.isTri === true, "tri-hchp-synthetic: tri not detected");
    assert(d.tariff === "hchp", `tri-hchp-synthetic: tariff=${d.tariff}`);
    assert(d.powerEntity === `${P}total_apparent_power`,
      `tri-hchp-synthetic: powerEntity=${d.powerEntity} — must be SINSTS total, not SINSTS1`);
    // suffix-collision regression: apparent_power must NOT have claimed the total
    assert(d.map.apparent_power === `${P}apparent_power`,
      `tri-hchp-synthetic: apparent_power mis-bound to ${d.map.apparent_power}`);
    assert(d.map.average_rms_voltage_measure_period_ph_b === `${P}average_rms_voltage_measure_period_ph_b`,
      "tri-hchp-synthetic: UMOY2 'measure' oddity not resolved");

    const ph = viewConfigs.get("phases");
    const volt = collectCards(ph).find((c) => c.type === "custom:mini-graph-card" && /Tension/.test(c.name));
    assert(volt && volt.entities.length === 3 &&
      volt.entities[0].entity === `${P}rms_voltage` &&
      volt.entities[1].entity === `${P}rms_voltage_ph_b` &&
      volt.entities[2].entity === `${P}rms_voltage_ph_c`,
      "tri-hchp-synthetic: per-phase voltage card wrong");
    const bal = collectCards(ph).find((c) => c.type === "custom:mini-graph-card" && /apparente/.test(c.name));
    assert(bal && bal.entities.some((e) => e.y_axis === "secondary" && e.entity === `${P}total_apparent_power`),
      "tri-hchp-synthetic: balance card missing total on secondary axis");

    const en = viewConfigs.get("energie");
    const daily = collectCards(en).find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "31d");
    assert(daily && daily.entities.length === 2 &&
      daily.entities[0].entity === `${P}current_tier1_summ_delivered` &&
      daily.entities[0].name === "Heures Creuses" &&
      daily.entities[0].marker.color === "#3182bd" &&
      daily.entities[1].name === "Heures Pleines" &&
      daily.entities[1].marker.color === "#e6550d",
      "tri-hchp-synthetic: HC/HP daily traces wrong");
    // prices configured -> cost card with store_var/map_y_numbers total
    const cost = collectCards(en).find((c) => c.type === "custom:plotly-graph" && /Coût|cost/i.test(c.title ?? "") && c.hours_to_show === "13M");
    assert(cost, "tri-hchp-synthetic: cost card missing despite configured prices");
    const totalTrace = cost.entities[cost.entities.length - 1];
    assert(totalTrace.mode === "text" && JSON.stringify(totalTrace.filters).includes("map_y_numbers") &&
      JSON.stringify(totalTrace.filters).includes("12.86"),
      "tri-hchp-synthetic: cost total trace must sum vars + subscription");

    // fix round 1: hc/hp variant of the prices table (details view), with the
    // current period highlighted from LTARF ('lhc' flag)
    const det = viewConfigs.get("compteur");
    const prices = collectCards(det).find((c) => c.type === "markdown" && /tarifs|prices/i.test(c.title ?? ""));
    assert(prices && prices.content.includes("| 0,2068 |") && prices.content.includes("| 0,2700 |"),
      "tri-hchp-synthetic: prices table must list the HC and HP prices (fr comma, 4 decimals — fix round 1)");
    assert(prices && prices.content.includes("lhc") && prices.content.includes("{% if lhc %}") &&
      prices.content.includes("{% if lok and not lhc %}") && prices.content.includes("**⚡"),
      "tri-hchp-synthetic: prices table must highlight HC vs HP from LTARF");
    assert(prices && prices.content.includes("**12,86**") && !/\| [^|]*12,86[^|]*\|/.test(prices.content),
      "tri-hchp-synthetic: subscription must be below the table, not under the €/kWh header");
  },

  "mono-base-synthetic": async (fixture, gen) => {
    const { dash, viewConfigs } = gen;
    assert(!dash.views.some((v) => v.path === "phases"), "mono-base-synthetic: no phases view expected");
    const d = dash.views[0].strategy.discovery;
    assert(d.tariff === "base", `mono-base-synthetic: tariff=${d.tariff}`);
    assert(d.powerEntity === "sensor.linky_sinsts", `mono-base-synthetic: powerEntity=${d.powerEntity}`);
    const en = viewConfigs.get("energie");
    const daily = collectCards(en).find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "31d");
    assert(daily && daily.entities.length === 1 && daily.entities[0].entity === "sensor.linky_east",
      "mono-base-synthetic: BASE energy view must use the single EAST trace");
    // language: en
    assert(dash.views[0].title === "Overview", `mono-base-synthetic: en i18n not applied (${dash.views[0].title})`);
    assert(daily.entities[0].name === "Consumption", "mono-base-synthetic: en trace name not applied");
  },

  "no-zlinky": async (fixture, gen) => {
    const { dash, viewConfigs } = gen;
    assert(dash.views.length === 1, `no-zlinky: expected a single setup view, got ${dash.views.length}`);
    assert(!dash.views[0].strategy, "no-zlinky: setup view must be inline, not strategy-nested");
    const cards = collectCards([...viewConfigs.values()]);
    assert(cards.length === 1 && cards[0].type === "markdown" && /LiXee/.test(cards[0].content) &&
      /device_id/.test(cards[0].content),
      "no-zlinky: setup markdown must explain the LiXee search and the device_id override");
  },

  // ── v1.4b: prices from the public EDF grid (supplier presumed) ──────────
  "mono-tempo-grid": async (fixture, gen) => {
    const { dash, viewConfigs } = gen;
    const pr = dash.views[0].strategy.discovery.pricing;
    assert(pr && pr.source === "grid" && pr.reason === "grid" && pr.supplier_assumed === true && pr.energy_match === false,
      `mono-tempo-grid: pricing wrong ${JSON.stringify(pr)}`);
    assert(pr.prices.tempo.hp_rouge === 0.7295 && pr.prices.subscription_monthly === 15.8 && pr.grid_meta.kva === "6" &&
      pr.grid_meta.origin === "fetch" && pr.grid_meta.applicable_from === "2026-08-01",
      "mono-tempo-grid: grid prices / meta wrong");
    const ov = viewConfigs.get("apercu");
    const sec = sectionsOf(ov).find((s) => s.cards[0].heading === "Mon tarif");
    assert(sec, "mono-tempo-grid: « Mon tarif » section missing");
    const subIdx = sec.cards.findIndex((c) => c.type === "custom:mushroom-template-card" && c.icon === "mdi:file-sign");
    const sub = sec.cards[subIdx];
    assert(sub, "mono-tempo-grid: subscription mushroom card missing");
    assert(sub.primary === "EDF Tarif Bleu · Option Tempo · 6 kVA", `mono-tempo-grid: primary ${sub.primary}`);
    for (const frag of ["15,80 € TTC/mois · 189,60 €/an", "HP Bleu → 0,1654 €/kWh", "HC Rouge → 0,1615 €/kWh",
      "grille du 01/08/2026", "fournisseur présumé", "en ce moment :", "{% else %}—{% endif %}"]) {
      assert(sub.secondary.includes(frag), `mono-tempo-grid: subscription secondary lacks "${frag}"`);
    }
    assert(sub.multiline_secondary === true && sub.icon_color === "blue" && sub.badge_icon === "mdi:help-circle-outline" &&
      sub.badge_color === "amber" && sub.tap_action.action === "url" && sub.tap_action.url_path === GRID.source_url,
      "mono-tempo-grid: subscription card attributes wrong");
    assert(sub.entity === "sensor.compteur_electrique_current_price", "mono-tempo-grid: subscription card must re-render on LTARF");
    const cap = sec.cards[subIdx + 1];
    assert(cap && cap.type === "markdown" && cap.content.includes("grille publique EDF"),
      "mono-tempo-grid: subscription caption missing");
    assert(!/supplier: edf_trv/.test(JSON.stringify(ov)), "mono-tempo-grid: no invitation card expected");
    assert(!collectCards(ov).some((c) => c.type === "markdown" && /Vos tarifs/.test(c.title ?? "")),
      "mono-tempo-grid: no invitation card expected (title)");
    // overview chips count unchanged (price chips live in the energy view)
    const ovChips = collectCards(ov).filter((c) => c.type === "custom:mushroom-chips-card");
    assert(ovChips.length === 1 && ovChips[0].chips.length === 7, "mono-tempo-grid: overview STGE chips changed");

    const en = viewConfigs.get("energie");
    assert(headings(en).join("|") === "Jour par jour|Mois par mois|Mes coûts", `mono-tempo-grid: energy headings ${headings(en).join("|")}`);
    const costSec = sectionsOf(en).find((s) => s.cards[0].heading === "Mes coûts");
    const chips = costSec.cards.find((c) => c.type === "custom:mushroom-chips-card");
    assert(chips && chips.alignment === "start" && chips.chips.length === 6, "mono-tempo-grid: 6 price chips expected");
    assert(chips.chips.map((c) => c.icon_color).join(",") === "blue,blue,grey,grey,red,red", "mono-tempo-grid: chip colors wrong");
    assert(chips.chips[0].content.includes("HC Bleu 0,1356 €") && chips.chips[0].content.includes("⚡") &&
      chips.chips[0].content.includes("{{ '⚡ ' if (") && chips.chips[0].icon === "mdi:circle" &&
      chips.chips[0].tap_action.action === "more-info" && chips.chips[5].content.includes("HP Rouge 0,7295 €"),
      "mono-tempo-grid: chip contents wrong");
    assert(costSec.cards.indexOf(chips) === 1, "mono-tempo-grid: chips must come first in « Mes coûts »");
    assert(!collectCards(en).some((c) => c.type === "energy-date-selection" || c.type === "energy-sources-table"),
      "mono-tempo-grid: native energy cards must not appear (prefs rejected)");
    const dailyCost = costSec.cards.find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "7d");
    assert(dailyCost && dailyCost.title === "Coût par jour (7 j)" && dailyCost.refresh_interval === 60 &&
      dailyCost.defaults.entity.xperiod === 86400000 && dailyCost.defaults.entity.xperiodalignment === "middle" &&
      dailyCost.layout.yaxis.tickformat === ".2f" && dailyCost.layout.yaxis.rangemode === "tozero",
      "mono-tempo-grid: daily cost card config wrong");
    const priced = dailyCost.entities.slice(0, -1);
    assert(priced.length === 6 && priced.every((e, i) => e.period === "day" && e.statistic === "sum" &&
      JSON.stringify(e.filters) === JSON.stringify(["delta", { multiply: [0.1356, 0.1654, 0.1536, 0.1921, 0.1615, 0.7295][i] }, { store_var: `cost_${i}` }])),
      "mono-tempo-grid: daily cost traces wrong");
    const dTotal = dailyCost.entities[6];
    const dExpr = dTotal.filters[1].map_y_numbers;
    assert(dTotal.period === "day" && dTotal.texttemplate === "<b>%{y:.2f} €</b>" &&
      dExpr === [0, 1, 2, 3, 4, 5].map((i) => `vars.cost_${i}.ys[i]`).join(" + ") && !dExpr.includes("15.8"),
      "mono-tempo-grid: daily total trace wrong (subscription must be excluded)");
    const monthlyCost = costSec.cards.find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "13M");
    assert(monthlyCost && monthlyCost.entities[6].filters[1].map_y_numbers.endsWith(" + 15.8") &&
      monthlyCost.entities.every((e) => e.period === "month"),
      "mono-tempo-grid: monthly cost card must keep the subscription");
    assert(costSec.cards.indexOf(dailyCost) < costSec.cards.indexOf(monthlyCost), "mono-tempo-grid: daily cost before monthly");
    const mCap = costSec.cards[costSec.cards.indexOf(monthlyCost) + 1];
    assert(mCap.type === "markdown" && mCap.content.includes("Prix : grille EDF Tarif Bleu du 01/08/2026."),
      "mono-tempo-grid: monthly caption must name the source");
    const dCap = costSec.cards[costSec.cards.indexOf(dailyCost) + 1];
    assert(dCap.type === "markdown" && dCap.content.includes("abonnement exclu"), "mono-tempo-grid: daily caption wrong");

    const det = viewConfigs.get("compteur");
    const table = collectCards(det).find((c) => c.type === "markdown" && /Mes tarifs/.test(c.title ?? ""));
    assert(table && table.content.includes("Source : grille EDF Tarif Bleu du 01/08/2026") &&
      table.content.includes(`([PDF](${GRID.source_url}))`) &&
      table.content.includes("non identifiable par le compteur (NGTF = TEMPO)") &&
      table.content.includes("| 0,7295 |") && table.content.includes("**15,80**"),
      "mono-tempo-grid: details prices table enrichment wrong");
  },

  // ── v1.4b: Energy dashboard prices win over the grid ────────────────────
  "mono-tempo-energy": async (fixture, gen) => {
    const { dash, viewConfigs } = gen;
    const pr = dash.views[0].strategy.discovery.pricing;
    assert(pr.source === "energy" && pr.energy_match === true && pr.supplier_assumed === false && pr.grid_meta === null,
      `mono-tempo-energy: pricing wrong ${JSON.stringify(pr)}`);
    assert(pr.prices.tempo.hc_bleu === 0.1356 && pr.prices.tempo.hp_rouge === 0.7295 && pr.prices.subscription_monthly === undefined,
      "mono-tempo-energy: prices from prefs wrong");
    const ov = viewConfigs.get("apercu");
    const sub = collectCards(ov).find((c) => c.type === "custom:mushroom-template-card" && c.icon === "mdi:file-sign");
    assert(sub && sub.primary === "Mes prix (tableau Énergie) · Option Tempo · 6 kVA", `mono-tempo-energy: primary ${sub && sub.primary}`);
    assert(!sub.secondary.includes("€/mois") && sub.secondary.includes("prix de votre tableau de bord Énergie") &&
      sub.secondary.includes("HP Bleu → 0,1654 €/kWh") && sub.badge_icon === undefined && sub.badge_color === undefined &&
      sub.tap_action.action === "navigate" && sub.tap_action.navigation_path === "/energy",
      "mono-tempo-energy: subscription card wrong");
    const sec = sectionsOf(ov).find((s) => s.cards[0].heading === "Mon tarif");
    const cap = sec.cards[sec.cards.indexOf(sub) + 1];
    assert(cap.type === "markdown" && cap.content.includes("tableau de bord Énergie"), "mono-tempo-energy: caption wrong");
    const en = viewConfigs.get("energie");
    const costSec = sectionsOf(en).find((s) => s.cards[0].heading === "Mes coûts");
    const i = costSec.cards.findIndex((c) => c.type === "energy-date-selection");
    assert(i > 0 && costSec.cards[i + 1].type === "energy-sources-table" &&
      costSec.cards[i + 1].title === "Détail kWh et € par période" && costSec.cards[i - 1].type === "custom:mushroom-chips-card",
      "mono-tempo-energy: native energy cards must follow the chips");
    assert(costSec.cards.some((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "7d") &&
      costSec.cards.some((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "13M"),
      "mono-tempo-energy: both cost plotly cards expected");
    const mCap = costSec.cards[costSec.cards.findIndex((c) => c.hours_to_show === "13M") + 1];
    assert(mCap.content.includes("Prix : tableau de bord Énergie."), "mono-tempo-energy: monthly caption source wrong");
    const table = collectCards(viewConfigs.get("compteur")).find((c) => c.type === "markdown" && /Mes tarifs/.test(c.title ?? ""));
    assert(table && table.content.includes("Source : votre tableau de bord Énergie") && !table.content.includes("Fournisseur :") &&
      !table.content.includes("Abonnement"), "mono-tempo-energy: details table wrong");
  },

  // ── v1.4b: BASE, supplier unknown -> invitation, no price cards ─────────
  "mono-base-invite": async (fixture, gen) => {
    const { dash, viewConfigs } = gen;
    const pr = dash.views[0].strategy.discovery.pricing;
    assert(pr.source === null && pr.prices === null && pr.reason === "supplier_unknown", `mono-base-invite: pricing ${JSON.stringify(pr)}`);
    const ov = viewConfigs.get("apercu");
    const inv = collectCards(ov).find((c) => c.type === "markdown" && c.title === "💡 Your prices");
    assert(inv && inv.content.includes("`supplier: edf_trv`") && inv.content.includes("**Energy** dashboard"),
      "mono-base-invite: invitation card missing / wrong");
    const sec = sectionsOf(ov).find((s) => s.cards[0].heading === "My tariff");
    assert(sec && sec.cards.includes(inv), "mono-base-invite: invitation must live in « My tariff »");
    assert(!collectCards(ov).some((c) => c.type === "custom:mushroom-template-card" && c.icon === "mdi:file-sign"),
      "mono-base-invite: no subscription card expected");
    const en = viewConfigs.get("energie");
    assert(headings(en).join("|") === "Day by day|Month by month", `mono-base-invite: energy headings ${headings(en).join("|")}`);
    assert(!collectCards(en).some((c) => c.type === "custom:mushroom-chips-card" || /cost/i.test(c.title ?? "")),
      "mono-base-invite: no chips / cost card expected");
    assert(!collectCards(viewConfigs.get("compteur")).some((c) => c.type === "markdown" && /My prices/.test(c.title ?? "")),
      "mono-base-invite: no prices table expected");
  },
};

/* ── runner ──────────────────────────────────────────────────────────────── */
const order = ["mono-tempo-real", "tri-hchp-synthetic", "mono-base-synthetic", "mono-tempo-nodeps", "mono-tempo-no-rte", "no-zlinky",
  "mono-tempo-grid", "mono-tempo-energy", "mono-base-invite"];
const available = readdirSync(fixturesDir).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
let failedFixtures = 0;

for (const name of order) {
  if (!available.includes(name)) {
    console.error(`FAIL ${name} — fixture file missing (run: node test/make-fixtures.mjs)`);
    failedFixtures++;
    continue;
  }
  const fixture = JSON.parse(readFileSync(join(fixturesDir, `${name}.json`), "utf8"));
  fixture.__name = name;
  failures = [];
  checks = 0;
  try {
    const gen = await generateAll(fixture);
    commonAssertions(name, fixture, gen);
    await EXPECTATIONS[name](fixture, gen);
  } catch (err) {
    failures.push(`unhandled error: ${err.stack || err}`);
  }
  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL ${name} (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS ${name} (${checks} assertions)`);
  }
}

/* ── unit tests: suffix-collision regression + unique_id parsing ─────────── */
{
  failures = [];
  checks = 0;
  // Entities WITHOUT parseable z2m unique_ids -> forces Pass B (suffix matching).
  const mk = (eid) => ({ entity_id: eid, device_id: "x", unique_id: `renamed-${eid}`, disabled_by: null });
  const map = mod.mapEntities([
    mk("sensor.tri_total_apparent_power"),
    mk("sensor.tri_apparent_power"),
    mk("sensor.tri_apparent_power_ph_b"),
    mk("sensor.tri_total_reactive_power"),
    mk("sensor.tri_reactive_power"),
  ]);
  assert(map.total_apparent_power === "sensor.tri_total_apparent_power" &&
    map.apparent_power === "sensor.tri_apparent_power",
    `suffix-collision: apparent_power claimed the total (${JSON.stringify(map)})`);
  assert(map.apparent_power_ph_b === "sensor.tri_apparent_power_ph_b", "suffix-collision: ph_b mis-bound");
  assert(map.total_reactive_power === "sensor.tri_total_reactive_power" &&
    map.reactive_power === "sensor.tri_reactive_power",
    "suffix-collision: reactive_power claimed the total");

  const u1 = mod.parseUniqueId("0x00158d0000c0ffee_EASF01_zigbee2mqtt");
  assert(u1 && u1.key === "easf01" && u1.ieee === "0x00158d0000c0ffee", "parseUniqueId: label key failed");
  const u2 = mod.parseUniqueId("0x00158d0000c0ffee_CCASN-1_zigbee2mqtt");
  assert(u2 && u2.key === "ccasn_1", "parseUniqueId: dash normalization failed");
  assert(mod.parseUniqueId("00:15:8d:00:00:c0:ff:ee-1-1794-0") === null, "parseUniqueId: ZHA format must not parse");

  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests (${checks} assertions)`);
  }
}

/* ── unit tests: fix round 1 (device ranking, pinned failures, tariff, Pass C) ─ */
{
  failures = [];
  checks = 0;
  const fixture = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-real.json"), "utf8"));
  const Z2M = "f8afa3980a1b2c3d4e5f60718293a4b5";
  const ZHA = "0aaa1111deadbeef2222333344445555";
  setDeps({ "mini-graph-card": true, "plotly-graph": true });

  // (1) One re-enabled ZHA-twin entity must NOT beat the fully-populated z2m
  //     device (enabledCount-descending ranking, not filter+id-sort).
  const f1 = structuredClone(fixture);
  f1.entity_registry.find((e) => e.device_id === ZHA).disabled_by = null;
  {
    const { device, candidates } = mod.findZlinkyDevice(f1.devices, f1.entity_registry, {});
    assert(device && device.id === Z2M,
      `twin-ranking: picked ${device && device.id} — ranking must prefer the device with most enabled entities`);
    assert(candidates.length === 2 && candidates[0] === Z2M,
      `twin-ranking: candidates must rank z2m first (${candidates})`);
    const d1 = await mod.discover(makeHass(f1), {});
    assert(d1.found && d1.device_id === Z2M, "twin-ranking: discover() picked the wrong device");
  }

  // (2) device_id pinned to the all-disabled ZHA twin -> dedicated setup view
  //     naming the problem and the active candidates (no 4 empty views).
  {
    const dash = await mod.ZlinkyDashboardStrategy.generate(
      { type: "custom:zlinky", device_id: ZHA, dep_wait_ms: 50 }, makeHass(fixture));
    assert(dash.views.length === 1 && !dash.views[0].strategy,
      "pinned-disabled: expected a single inline setup view");
    const card = dash.views[0].cards[0];
    assert(/aucune entité active/i.test(card.content) && card.content.includes(Z2M),
      "pinned-disabled: setup card must explain the disabled twin and list active candidates");
    // standalone view strategies must apply the same gate
    const view = await mod.ZlinkyPowerViewStrategy.generate(
      { type: "custom:zlinky-power", device_id: ZHA, dep_wait_ms: 50 }, makeHass(fixture));
    // v1.3: the blocker view goes through wrapView too -> a single-card
    // sections layout (masonry `cards` when use_sections: false)
    const blockerCards = collectCards(view).filter((c) => c.type !== "sections" && c.type !== "grid");
    assert(view.type === "sections" && blockerCards.length === 1 && /aucune entité active/i.test(blockerCards[0].content),
      "pinned-disabled: standalone view must show the same setup card");
  }

  // (3) device_id typo -> "device_id introuvable", not the misleading "not paired"
  {
    const dash = await mod.ZlinkyDashboardStrategy.generate(
      { type: "custom:zlinky", device_id: "deadbeef", dep_wait_ms: 50 }, makeHass(fixture));
    assert(/introuvable/i.test(dash.views[0].cards[0].content),
      "bad-device-id: typo must yield the device_id-not-found message");
  }

  // (4) detectTariff: plural LTARF, EASF heuristic, invalid forced tariff
  {
    const st = (s) => ({ state: s, attributes: {} });
    const h = (states) => ({ states });
    assert(mod.detectTariff(h({ "sensor.x_ltarf": st("HEURES CREUSES") }), { current_price: "sensor.x_ltarf" }) === "hchp",
      "detectTariff: plural 'HEURES CREUSES' must yield hchp");
    const idx = {
      current_tier3_summ_delivered: "sensor.x_easf03",
      current_tier5_summ_delivered: "sensor.x_easf05",
    };
    assert(mod.detectTariff(h({ "sensor.x_easf03": st("12.5"), "sensor.x_easf05": st("0") }), idx) === "unknown",
      "detectTariff: EASF03-only (ZEN Flex / SEM WE shape) must be unknown, not tempo");
    assert(mod.detectTariff(h({ "sensor.x_easf03": st("12.5"), "sensor.x_easf05": st("3") }), idx) === "tempo",
      "detectTariff: non-zero EASF05 must yield tempo");
    assert(mod.detectTariff(h({ "sensor.x_ngtf": st("TEMPO") }), { current_tarif: "sensor.x_ngtf" }, { tariff: "banana" }) === "tempo",
      "detectTariff: unknown forced tariff must fall back to auto detection");
  }

  // (5) validateOptions: invalid values warned; string-numeric gauge_max accepted
  {
    const t = mod.makeT("fr");
    const vo = mod.validateOptions({ tariff: "banana", gauge_max: "abc", tempo_entity: "bad'id", dep_wait_ms: "x" }, t);
    const w = vo.warnings.join(" | ");
    assert(/tariff: banana/.test(w) && /gauge_max/.test(w) && /tempo_entity/.test(w) && /dep_wait_ms/.test(w),
      `validateOptions: invalid values not all flagged (${w})`);
    assert(mod.validateOptions({ gauge_max: "9000" }, t).warnings.length === 0,
      "validateOptions: numeric-string gauge_max must be accepted");
  }

  // (6) Pass C: original_name TIC labels resolve renamed entities lacking unique_id
  {
    const mkR = (eid, orig) => ({ entity_id: eid, device_id: "x", disabled_by: null, original_name: orig });
    const mapC = mod.mapEntities([
      mkR("sensor.my_renamed_contract", "NGTF"),
      mkR("sensor.my_renamed_prm", "PRM"),
      mkR("sensor.my_renamed_serial", "ADSC"),
    ]);
    assert(mapC.current_tarif === "sensor.my_renamed_contract" &&
      mapC.site_id === "sensor.my_renamed_prm" &&
      mapC.meter_serial_number === "sensor.my_renamed_serial",
      `pass-C: original_name TIC labels must resolve renamed no-unique_id entities (${JSON.stringify(mapC)})`);
  }

  // (7) get_entries fallback: registry list WITHOUT unique_id + renamed
  //     entity_ids -> unique_ids recovered via config/entity_registry/get_entries
  {
    const f2 = structuredClone(fixture);
    const extended = {};
    f2.entity_registry = f2.entity_registry.map((e, i) => {
      if (e.device_id !== Z2M) return e;
      const renamed = { ...e, entity_id: `sensor.renamed_${i}` };
      delete renamed.original_name; // isolate Pass A via get_entries
      extended[renamed.entity_id] = { entity_id: renamed.entity_id, unique_id: e.unique_id };
      delete renamed.unique_id;
      return renamed;
    });
    let getEntriesCalled = false;
    const hass2 = {
      states: {},
      async callWS(msg) {
        if (msg.type === "config/device_registry/list") return f2.devices;
        if (msg.type === "config/entity_registry/list") return f2.entity_registry;
        if (msg.type === "config/entity_registry/get_entries") {
          getEntriesCalled = true;
          return Object.fromEntries(msg.entity_ids.map((id) => [id, extended[id] ?? null]));
        }
        throw new Error(`unexpected callWS: ${msg.type}`);
      },
    };
    const d2 = await mod.discover(hass2, {});
    const eastEntry = Object.values(extended).find((x) => /_EAST_zigbee2mqtt$/i.test(x.unique_id));
    assert(getEntriesCalled, "get_entries fallback: extended entries were never requested");
    assert(d2.found && eastEntry && d2.map.current_summ_delivered === eastEntry.entity_id,
      `get_entries fallback: EAST not recovered (${d2.map.current_summ_delivered})`);
  }

  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests-round1 (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests-round1 (${checks} assertions)`);
  }
}

/* ── unit tests: v1.1 (RTE Tempo discovery, new options) ─────────────────── */
{
  failures = [];
  checks = 0;
  const st = (s) => ({ state: s, attributes: {} });

  // presence requires BOTH couleur_actuelle and prochaine_couleur
  const partial = { states: { "sensor.rte_tempo_couleur_actuelle": st("Bleu") } };
  assert(mod.discoverRteTempo(partial).present === false,
    "rte-discovery: couleur alone must not count as present");
  const full = {
    states: {
      "sensor.rte_tempo_couleur_actuelle": st("Bleu"),
      "sensor.rte_tempo_prochaine_couleur": st("Rouge"),
      "sensor.rte_tempo_cycle_jours_deja_places_blanc": st("43"),
    },
  };
  const r1 = mod.discoverRteTempo(full);
  assert(r1.present === true && r1.prefix === "rte_tempo" &&
    r1.entities.joursPlaces.blanc === "sensor.rte_tempo_cycle_jours_deja_places_blanc" &&
    r1.entities.hc === null,
    `rte-discovery: default-prefix discovery wrong (${JSON.stringify(r1)})`);

  // custom prefix honored; malformed prefix falls back to the default
  const custom = {
    states: {
      "sensor.tempo_edf_couleur_actuelle": st("Blanc"),
      "sensor.tempo_edf_prochaine_couleur": st("Bleu"),
    },
  };
  assert(mod.discoverRteTempo(custom, { rte_tempo_prefix: "tempo_edf" }).present === true,
    "rte-discovery: custom rte_tempo_prefix not honored");
  assert(mod.discoverRteTempo(custom, { rte_tempo_prefix: "Bad'Prefix!" }).present === false,
    "rte-discovery: malformed prefix must fall back to rte_tempo (injection guard)");

  // validateOptions: new options accepted / flagged
  const t = mod.makeT("fr");
  assert(mod.validateOptions({ rte_tempo_prefix: "tempo_edf", use_mushroom: "auto" }, t).warnings.length === 0,
    "validateOptions: valid rte_tempo_prefix/use_mushroom must not warn");
  const w = mod.validateOptions({ rte_tempo_prefix: "Bad'Prefix!", use_mushroom: "banana" }, t).warnings.join(" | ");
  assert(/rte_tempo_prefix/.test(w) && /use_mushroom/.test(w),
    `validateOptions: invalid v1.1 option values not flagged (${w})`);

  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests-v11 (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests-v11 (${checks} assertions)`);
  }
}

/* ── unit tests: fix round 1 v1.1 — language:en with mushroom + RTE Tempo ──
 * Guards against French leaking back into the new pedagogic/mushroom cards
 * (the only other en fixture is mono-base-synthetic: base tariff, no
 * mushroom, no RTE Tempo — it would never catch such a regression).
 */
{
  failures = [];
  checks = 0;
  const fixture = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-real.json"), "utf8"));
  const enFixture = structuredClone(fixture);
  enFixture.config = { ...(enFixture.config ?? {}), language: "en" };
  try {
    const gen = await generateAll(enFixture);
    commonAssertions("mono-tempo-real-en", enFixture, gen);
    const { viewConfigs } = gen;

    const ov = collectCards(viewConfigs.get("apercu"));
    const heroToday = ov.find((c) => c.type === "custom:mushroom-template-card" &&
      c.entity === "sensor.rte_tempo_couleur_actuelle");
    assert(heroToday && heroToday.primary === "Today",
      `en-run: hero primary must be 'Today' (got ${heroToday && heroToday.primary})`);
    const heroTomorrow = ov.find((c) => c.type === "custom:mushroom-template-card" &&
      c.entity === "sensor.rte_tempo_prochaine_couleur");
    assert(heroTomorrow && heroTomorrow.primary === "Tomorrow" &&
      heroTomorrow.secondary.includes("not announced yet"),
      "en-run: 'Tomorrow' card must use the en unknown fallback string");

    const det = collectCards(viewConfigs.get("compteur"));
    const idPrm = det.find((c) => c.type === "custom:mushroom-template-card" &&
      (c.entity ?? "").endsWith("_site_id"));
    assert(idPrm && /PRM — Delivery point/.test(idPrm.primary) && /delivery point/i.test(idPrm.secondary),
      "en-run: identity PRM card must carry the en explanation");
    const cycleBleu = det.find((c) => c.type === "custom:mushroom-template-card" &&
      c.entity === "sensor.rte_tempo_cycle_jours_deja_places_bleu");
    assert(cycleBleu && cycleBleu.primary === "Blue days" && cycleBleu.secondary.includes("days placed"),
      "en-run: Tempo cycle counters must use the en cycle strings");
    const prices = det.find((c) => c.type === "markdown" && /My prices/.test(c.title ?? ""));
    assert(prices && prices.content.includes("Price (€/kWh)") && prices.content.includes("Blue off-peak"),
      "en-run: prices table must use the en period/price strings");
    const contractRows = det.filter((c) => c.type === "entities")
      .flatMap((c) => c.entities ?? [])
      .map((e) => (typeof e === "object" ? e.name : ""));
    assert(contractRows.includes("NGTF — Supplier calendar") &&
      contractRows.includes("LTARF — Current tariff period") &&
      contractRows.includes("EAST — Total index"),
      `en-run: contract/index row glosses must be localized (got ${contractRows.filter(Boolean).slice(0, 8)})`);
    assert(!JSON.stringify([...viewConfigs.values()]).match(/Calendrier fournisseur|Période tarifaire|Index injecté|Horodate/),
      "en-run: no hardcoded French gloss may survive in the en output");

    // v1.3: en headings (heading cards) + explanation captions on views 1-3
    const ovEn = viewConfigs.get("apercu");
    const ovJson = JSON.stringify(ovEn);
    assert(headings(ovEn).join("|") === "My power|My tariff|My energy|My meter",
      `en-run: overview headings wrong: ${headings(ovEn).join("|")}`);
    for (const s of ["what the breaker sees", "The Tempo colour sets", "since midnight",
                     "coloured against your contract", "highest power drawn", "of your 6 kVA subscription",
                     "Today's peak", "Yesterday's peak", "status register", "Breaker closed",
                     "8 virtual relays", "of your 6 kVA contract", "VA headroom"]) {
      assert(ovJson.includes(s), `en-run: overview heading/caption "${s}…" missing`);
    }
    const ovBadges = collectCards(ovEn).filter((c) => c.type === "heading").flatMap((c) => c.badges ?? []);
    assert(ovBadges.some((b) => b.name === "Contract") && ovBadges.some((b) => b.name === "Meter index"),
      "en-run: heading badges must use the en badge strings");
    const powEn = viewConfigs.get("puissance");
    const powJson = JSON.stringify(powEn);
    assert(headings(powEn).join("|") === "Live|My real power|Grid quality|My records",
      `en-run: power headings wrong: ${headings(powEn).join("|")}`);
    assert(!powJson.includes("Average consumption per half-hour"),
      "en-run: standalone CCASN sparkline must be dropped in mono");
    for (const s of ["Live consumption (6 h)", "Apparent power", "30-min average load", "Two traces over 6 h",
                     "solid line", "amps", "230 V"]) {
      assert(powJson.includes(s), `en-run: power heading/caption "${s}…" missing`);
    }
    const enEn = viewConfigs.get("energie");
    const enJson = JSON.stringify(enEn);
    assert(headings(enEn).join("|") === "Day by day|Month by month|My costs",
      `en-run: energy headings wrong: ${headings(enEn).join("|")}`);
    for (const s of ["split by colour and period", "Each bar = one month", "not a bill"]) {
      assert(enJson.includes(s), `en-run: energy heading/caption "${s}…" missing`);
    }
    assert(!JSON.stringify([...viewConfigs.values()]).match(/Ma puissance|Mon compteur|Conso live|état inconnu|Disjoncteur|"Puissance"|Puissance apparente/),
      "en-run: no hardcoded French v1.3 string may survive in the en output");
    const heroEn = collectCards(ovEn).find((c) => c.type === "custom:mini-graph-card" && c.hours_to_show === 24);
    assert(heroEn && heroEn.entities[0].name === "Apparent power",
      "en-run: the hero 24 h series name must be translated (mini-graph-card shows it while hovering)");
  } catch (err) {
    failures.push(`unhandled error: ${err.stack || err}`);
  }
  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests-en-mushroom (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests-en-mushroom (${checks} assertions)`);
  }
}

/* ── unit tests: v1.2 — card-mod detection, styled run, degradations ─────── */
{
  failures = [];
  checks = 0;
  const fixture = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-real.json"), "utf8"));
  const P = "sensor.compteur_electrique_";
  try {
    // (1) every v1.2 string exists in BOTH dicts
    const V12_KEYS = [
      "head.tariff", "head.live", "head.records", "head.energy", "head.meter",
      "head.grid_quality", "head.day_by_day", "head.month_by_month", "head.cost",
      "card.load_curve_human", "records.peak_today", "records.peak_yesterday",
      "records.of_sub", "records.caption",
      "expl.sinsts", "expl.injected", "expl.tempo_hero", "expl.energy_today",
      "expl.power_vs_yesterday", "expl.load_curve", "expl.current",
      "expl.voltage", "expl.records_power", "expl.daily_bars_tempo",
      "expl.daily_bars_hchp", "expl.daily_bars_base", "expl.monthly_bars",
      "expl.cost", "warn.missing_card_mod",
    ];
    for (const k of V12_KEYS) {
      assert(typeof mod.I18N.fr[k] === "string" && mod.I18N.fr[k].length > 0, `i18n: fr missing "${k}"`);
      assert(typeof mod.I18N.en[k] === "string" && mod.I18N.en[k].length > 0, `i18n: en missing "${k}"`);
    }

    // (2) detectDeps: use_card_mod auto|true|false, same semantics as use_mushroom
    setDeps({});
    assert((await mod.detectDeps({ dep_wait_ms: 50 })).cardMod === false,
      "detectDeps: card-mod undetected must yield cardMod:false");
    setDeps({ "card-mod": true });
    assert((await mod.detectDeps({ dep_wait_ms: 50 })).cardMod === true,
      "detectDeps: card-mod element present must be detected (auto)");
    assert((await mod.detectDeps({ dep_wait_ms: 50, use_card_mod: true })).cardMod === true,
      "detectDeps: use_card_mod:true must detect the present element");
    assert((await mod.detectDeps({ dep_wait_ms: 50, use_card_mod: false })).cardMod === false,
      "detectDeps: use_card_mod:false must force cardMod:false even when the element exists");

    // (3) validateOptions knows use_card_mod
    const t = mod.makeT("fr");
    assert(mod.validateOptions({ use_card_mod: "auto" }, t).warnings.length === 0,
      "validateOptions: use_card_mod:'auto' must not warn");
    assert(/use_card_mod/.test(mod.validateOptions({ use_card_mod: "banana" }, t).warnings.join(" ")),
      "validateOptions: invalid use_card_mod value must be flagged");

    // (4) card-mod PRESENT run — styled cards appear, invariants hold
    const cmFixture = structuredClone(fixture);
    cmFixture.deps = { ...(cmFixture.deps ?? {}), "card-mod": true };
    const gen = await generateAll(cmFixture);
    commonAssertions("mono-tempo-real-cardmod", cmFixture, gen);
    const ov = collectCards(gen.viewConfigs.get("apercu"));
    const heroToday = ov.find((c) => c.type === "custom:mushroom-template-card" &&
      c.entity === "sensor.rte_tempo_couleur_actuelle");
    assert(heroToday && heroToday.card_mod &&
      heroToday.card_mod.style.includes("border-left") && heroToday.card_mod.style.includes("--zl-accent") &&
      heroToday.card_mod.style.includes("--rgb-grey"),
      "cardmod-run: hero 'Aujourd'hui' must carry the Tempo accent (blanc = grey)");
    const heroTomorrow = ov.find((c) => c.type === "custom:mushroom-template-card" &&
      c.entity === "sensor.rte_tempo_prochaine_couleur");
    assert(heroTomorrow && !heroTomorrow.card_mod,
      "cardmod-run: 'Demain' must stay plain (restraint)");
    const big = ov.find((c) => c.type === "custom:mushroom-template-card" &&
      c.icon === "mdi:flash" && c.entity === `${P}sinsts`);
    assert(big && big.card_mod && big.card_mod.style.includes("pulse") &&
      big.card_mod.style.includes("4500") && big.card_mod.style.includes("--card-primary-font-size: 28px"),
      "cardmod-run: big-number card must pulse above 0.75×prefVA (4500 VA literal)");
    // keyframes are tree-scoped: the injected style must be self-contained
    // (neither HA nor mushroom defines `pulse` inside this shadow root)
    assert(big && big.card_mod && big.card_mod.style.includes("animation: pulse") &&
      big.card_mod.style.includes("@keyframes pulse"),
      "cardmod-run: pulse style must ship its own @keyframes next to the animation");
    const trophies = ov.filter((c) => /^mdi:trophy/.test(c.icon ?? ""));
    assert(trophies.length === 2 &&
      trophies.every((c) => c.card_mod && c.card_mod.style.includes("22px") && !c.card_mod.style.includes("{%")),
      "cardmod-run: both trophy cards need the STATIC big-number style");
    assert(trophies.every((c) => c.multiline_secondary === true),
      "cardmod-run: trophy secondaries (hero-record sentence) must be multiline");
    const caption = ov.find((c) => c.type === "markdown" && (c.content ?? "").startsWith("💡"));
    assert(caption && caption.card_mod && caption.card_mod.style.includes("--secondary-text-color"),
      "cardmod-run: captions must be chrome-less styled markdown (no leading italic)");
    // hui-markdown-card pads its inner ha-markdown; the caption style must
    // neutralize it or captions keep full card padding
    assert(caption && /ha-markdown\s*{[^}]*padding[^}]*!important/s.test(caption.card_mod.style),
      "cardmod-run: caption style must flatten the inner ha-markdown padding");
    assert(!JSON.stringify(gen.viewConfigs.get("apercu")).includes("*💡"),
      "cardmod-run: italic caption fallback must not appear when card-mod is present");
    for (const path of ["puissance", "energie"]) {
      const styles = collectCardModStyles(gen.viewConfigs.get(path));
      assert(styles.every((s) => !s.includes("{%")),
        `cardmod-run: view "${path}" must only carry STATIC card_mod styles (R2)`);
    }

    // (4b) STGE-only tempo fallback (no RTE hero): the accent moves to the
    //      tariff badge markdown, color source = LTARF
    const noRte = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-no-rte.json"), "utf8"));
    noRte.deps = { ...(noRte.deps ?? {}), "card-mod": true };
    const genNoRte = await generateAll(noRte);
    commonAssertions("mono-tempo-no-rte-cardmod", noRte, genNoRte);
    const badge = collectCards(genNoRte.viewConfigs.get("apercu")).find(
      (c) => c.type === "markdown" && /Demain|Tomorrow/.test(c.content ?? "") && c.card_mod);
    assert(badge && badge.card_mod.style.includes("'BLEU' in l") &&
      badge.card_mod.style.includes("border-left") && badge.card_mod.style.includes("--zl-accent"),
      "cardmod-norte: STGE tempo badge must carry the LTARF-sourced color accent");

    // (5) use_card_mod:false forces the invariant even with the element present
    const offFixture = structuredClone(cmFixture);
    offFixture.config = { ...(offFixture.config ?? {}), use_card_mod: false };
    const genOff = await generateAll(offFixture);
    assert(!JSON.stringify([...genOff.viewConfigs.values()]).includes('"card_mod"'),
      "cardmod-off: use_card_mod:false must strip every card_mod key");

    // (6) prefVA unknown -> no pulse, records secondary label-only, amber icon
    const nullFixture = structuredClone(cmFixture);
    nullFixture.states[`${P}pref`].state = "unavailable";
    const genNull = await generateAll(nullFixture);
    const dNull = genNull.dash.views[0].strategy.discovery;
    assert(dNull.prefVA === null, `prefva-null: prefVA=${dNull.prefVA}, expected null`);
    const ovNull = collectCards(genNull.viewConfigs.get("apercu"));
    const bigNull = ovNull.find((c) => c.type === "custom:mushroom-template-card" &&
      c.icon === "mdi:flash" && c.entity === `${P}sinsts`);
    assert(bigNull && bigNull.card_mod && !bigNull.card_mod.style.includes("pulse"),
      "prefva-null: pulse must not be emitted when prefVA is unknown");
    const trophiesNull = ovNull.filter((c) => /^mdi:trophy/.test(c.icon ?? ""));
    assert(trophiesNull.length === 2 &&
      trophiesNull.every((c) => !c.secondary.includes(" % ") && !c.secondary.includes("pct") && c.secondary.includes("{% if is_number(v) %}")) &&
      trophiesNull.every((c) => c.icon_color === "amber"),
      "prefva-null: records secondary must be label-only with amber icons");

    // (7) sections mode (explicit use_sections: true — same as the v1.3
    //     default): one grid section per group, led by a heading card
    const secFixture = structuredClone(cmFixture);
    secFixture.config = { ...(secFixture.config ?? {}), use_sections: true };
    const genSec = await generateAll(secFixture);
    const ovSec = genSec.viewConfigs.get("apercu");
    assert(ovSec.type === "sections" && Array.isArray(ovSec.sections) && ovSec.sections.length === 4,
      `sections: overview with every dep must emit exactly 4 grid sections (got ${ovSec.sections && ovSec.sections.length})`);
    const headed = ovSec.sections.filter((s) => s.cards[0] && s.cards[0].type === "heading");
    assert(headed.length === 4 &&
      headed.every((s) => s.cards[0].heading_style === "title" && s.cards[0].icon && s.cards[0].heading),
      "sections: each named section must start with a titled, iconed heading card");
    assert(headed.map((s) => s.cards[0].heading).join("|") === "Ma puissance|Mon tarif|Mon énergie|Mon compteur",
      "sections: overview headings must use the head.* strings (records absorbed by Mon énergie)");
    assert(!JSON.stringify(ovSec).includes("## Mon tarif"),
      "sections: masonry markdown headings must not leak into sections mode");
  } catch (err) {
    failures.push(`unhandled error: ${err.stack || err}`);
  }
  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests-v12-cardmod (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests-v12-cardmod (${checks} assertions)`);
  }
}

/* ── unit tests: v1.3 — sections layout, hero, STGE chips, Conso live ────── */
{
  failures = [];
  checks = 0;
  const fixture = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-real.json"), "utf8"));
  const P = "sensor.compteur_electrique_";
  const nonHeading = (section) => section.cards.filter((c) => c.type !== "heading");
  const ownCards = (view) => sectionsOf(view).flatMap((s) => s.cards);
  try {
    // "all deps" variant = the real fixture + card-mod (no deps warning)
    const allFixture = structuredClone(fixture);
    allFixture.deps = { ...(allFixture.deps ?? {}), "card-mod": true };
    const genAll = await generateAll(allFixture);
    commonAssertions("v13-all-deps", allFixture, genAll);
    const nodeps = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-nodeps.json"), "utf8"));
    const genNo = await generateAll(nodeps);
    const tri = JSON.parse(readFileSync(join(fixturesDir, "tri-hchp-synthetic.json"), "utf8"));
    const genTri = await generateAll(tri);
    const runs = [["all-deps", genAll], ["nodeps", genNo], ["tri", genTri]];

    // 1. sections layout by default, max_columns 3, only grid sections
    for (const [tag, gen] of runs) {
      for (const [path, view] of gen.viewConfigs) {
        if (gen.dash.views.find((v) => v.path === path && !v.strategy)) continue;
        assert(view.type === "sections" && view.max_columns === 3 && Array.isArray(view.sections) &&
          view.sections.every((s) => s.type === "grid"),
          `v13 #1 ${tag}/${path}: sections layout with max_columns 3 must be the default`);
        // 2. no empty section, no orphan heading, heading only first
        for (const s of view.sections) {
          assert(nonHeading(s).length >= 1, `v13 #2 ${tag}/${path}: a section has no card besides its heading`);
          assert(s.cards.every((c, i) => c.type !== "heading" || i === 0),
            `v13 #2 ${tag}/${path}: a heading card must only lead its section`);
          const h = s.cards[0];
          if (h.type === "heading") {
            assert(h.heading_style === "title" && typeof h.heading === "string" && h.heading.length > 0 && h.icon,
              `v13 #2 ${tag}/${path}: heading card must carry heading_style title, a heading and an icon`);
            // 11. badges schema
            for (const b of h.badges ?? []) {
              const allowed = ["type", "entity", "name", "icon", "color", "show_icon", "show_state", "state_content",
                "tap_action", "hold_action", "double_tap_action", "visibility"];
              assert(b.type === "entity" && gen.hass.states[b.entity] && Object.keys(b).every((k) => allowed.includes(k)),
                `v13 #11 ${tag}/${path}: heading badge must be an entity badge with the native key set (${JSON.stringify(b)})`);
            }
            assert(!("badges" in h) || h.badges.length > 0, `v13 #11 ${tag}/${path}: badges must be omitted when empty`);
          }
          // 7. captions never orphan
          s.cards.forEach((c, i) => {
            if (!isCaption(c)) return;
            assert(i >= 1 && s.cards[i - 1].type !== "heading" && !isCaption(s.cards[i - 1]),
              `v13 #7 ${tag}/${path}: orphan caption "${c.content.slice(0, 40)}…"`);
          });
          // 12. no stack / grid survives flattening (2-4 children), 13. grid_options sanity
          for (const c of s.cards) {
            assert(!(c.type === "horizontal-stack" && c.cards && c.cards.length >= 2 && c.cards.length <= 4),
              `v13 #12 ${tag}/${path}: top-level horizontal-stack must be flattened`);
            assert(!(c.type === "grid" && c.square === false && Number.isInteger(c.columns)),
              `v13 #12 ${tag}/${path}: top-level grid must be flattened`);
            if (c.type === "heading") continue;
            const g = c.grid_options;
            assert(g && (g.columns === "full" || (Number.isInteger(g.columns) && g.columns >= 1 && g.columns <= 12)) &&
              (g.rows === undefined || g.rows === "auto" || (Number.isInteger(g.rows) && g.rows >= 1)),
              `v13 #13 ${tag}/${path}: card ${c.type} has invalid grid_options ${JSON.stringify(g)}`);
          }
        }
        assert(legacyGroupHeadings(view).length === 0, `v13 #1 ${tag}/${path}: no \`## \` markdown group heading may remain`);
      }
    }

    // 3. use_sections:false -> masonry, no headings, no grid_options, stacks kept
    const masonryFixture = structuredClone(allFixture);
    masonryFixture.config = { ...(masonryFixture.config ?? {}), use_sections: false };
    const genMas = await generateAll(masonryFixture);
    commonAssertions("v13-masonry", masonryFixture, genMas);
    for (const [path, view] of genMas.viewConfigs) {
      const json = JSON.stringify(view);
      assert(view.type === undefined && Array.isArray(view.cards) && view.cards.length > 0,
        `v13 #3 ${path}: use_sections:false must emit a masonry {cards} view`);
      assert(!collectCards(view).some((c) => c.type === "heading") && legacyGroupHeadings(view).length === 0,
        `v13 #3 ${path}: masonry must carry no heading card and no \`## \` markdown group heading`);
      assert(!json.includes("grid_options"), `v13 #3 ${path}: masonry must carry no grid_options`);
    }
    const ovMas = genMas.viewConfigs.get("apercu");
    assert(ovMas.cards.some((c) => c.type === "horizontal-stack") && ovMas.cards.some((c) => c.type === "gauge"),
      "v13 #3 apercu: masonry keeps the horizontal-stack rows and the gauge");
    const masOrder = ovMas.cards.map((c) => c.type);
    assert(masOrder.indexOf("gauge") < masOrder.indexOf("custom:mini-graph-card") &&
      masOrder.indexOf("custom:mini-graph-card") < masOrder.indexOf("statistic") ||
      masOrder.indexOf("gauge") < masOrder.indexOf("horizontal-stack"),
      `v13 #3 apercu: masonry keeps the section order (${masOrder.join(",")})`);

    // 4. gauge always, with/without mushroom; thresholds 60/85 %
    for (const [tag, gen, cols] of [["all-deps", genAll, 6], ["nodeps", genNo, "full"]]) {
      const gauge = collectCards(gen.viewConfigs.get("apercu")).find((c) => c.type === "gauge");
      assert(gauge && gauge.entity === `${P}sinsts` && gauge.needle === true && gauge.min === 0 && gauge.max === 6000 &&
        gauge.severity.green === 0 && gauge.severity.yellow === 3600 && gauge.severity.red === 5100 &&
        gauge.grid_options.columns === cols && gauge.grid_options.rows === 4,
        `v13 #4 ${tag}: hero gauge missing/wrong (needle, 0..6000, 3600/5100, grid ${cols}x4)`);
    }
    const gmFixture = structuredClone(allFixture);
    gmFixture.config = { ...(gmFixture.config ?? {}), gauge_max: 9000 };
    const genGm = await generateAll(gmFixture);
    const gaugeGm = collectCards(genGm.viewConfigs.get("apercu")).find((c) => c.type === "gauge");
    assert(gaugeGm && gaugeGm.max === 9000 && gaugeGm.severity.yellow === 5400 && gaugeGm.severity.red === 7650,
      "v13 #4 gauge_max 9000 -> 9000 / 5400 / 7650");
    const triGauge = collectCards(genTri.viewConfigs.get("apercu")).find((c) => c.type === "gauge");
    assert(triGauge && triGauge.max === 9000 && triGauge.severity.yellow === 5400 && triGauge.severity.red === 7650,
      "v13 #4 tri without PREF -> 9000 / 5400 / 7650");

    // 5. big number complement (mushroom only), beside the gauge, caption after
    const s1 = sectionsOf(genAll.viewConfigs.get("apercu")).find((s) => s.cards[0].heading === "Ma puissance");
    assert(s1, "v13 #5: 'Ma puissance' section missing");
    const big = s1 && s1.cards.find((c) => c.type === "custom:mushroom-template-card" && c.entity === `${P}sinsts`);
    assert(big && s1.cards[1].type === "gauge" && s1.cards[2] === big && isCaption(s1.cards[3]) &&
      s1.cards[3].content.includes("disjoncteur"),
      "v13 #5: hero order must be heading, gauge, big number, expl.sinsts caption");
    assert(big && big.icon_color.includes("3600") && big.icon_color.includes("5100") &&
      big.color === big.icon_color && big.secondary.includes("6 kVA") && big.secondary.includes("marge") &&
      big.secondary.includes("dépassement") && big.layout === "vertical" && big.vertical === true &&
      big.fill_container === true && big.grid_options.columns === 6 && big.grid_options.rows === 4,
      "v13 #5: big number must carry icon_color+color (3600/5100), share secondary, vertical compat keys, grid 6x4");
    const s1No = sectionsOf(genNo.viewConfigs.get("apercu")).find((s) => s.cards[0].heading === "Ma puissance");
    assert(s1No && !s1No.cards.some((c) => c.type.startsWith("custom:")) && s1No.cards[1].type === "gauge" &&
      isCaption(s1No.cards[2]) && s1No.cards[2].content.includes("disjoncteur"),
      "v13 #5 nodeps: no mushroom -> gauge then the expl.sinsts caption directly");
    const bigGm = collectCards(genGm.viewConfigs.get("apercu")).find((c) => c.type === "custom:mushroom-template-card" && c.entity === `${P}sinsts`);
    assert(bigGm && bigGm.icon_color.includes("5400") && bigGm.icon_color.includes("7650"),
      "v13 #5 gauge_max 9000: big number thresholds follow the gauge ceiling");
    // heading badges: PREF on S1, LTARF on S2, EAST on S3, none on S4
    const ovAllSecs = sectionsOf(genAll.viewConfigs.get("apercu"));
    const badgeOf = (title) => (ovAllSecs.find((s) => s.cards[0].heading === title) ?? { cards: [{}] }).cards[0].badges;
    assert(JSON.stringify(badgeOf("Ma puissance")) === JSON.stringify([{ type: "entity", entity: `${P}pref`, name: "Abonnement",
      icon: "mdi:file-sign", state_content: ["name", "state"], tap_action: { action: "more-info" } }]),
      "v13 #11: 'Ma puissance' heading badge must be the PREF contract badge");
    assert(JSON.stringify(badgeOf("Mon tarif")) === JSON.stringify([{ type: "entity", entity: `${P}current_price`,
      icon: "mdi:tag-text-outline", state_content: ["state"], tap_action: { action: "more-info" } }]),
      "v13 #11: 'Mon tarif' heading badge must be LTARF");
    assert(JSON.stringify(badgeOf("Mon énergie")) === JSON.stringify([{ type: "entity", entity: `${P}east`, name: "Index",
      icon: "mdi:counter", state_content: ["name", "state"], tap_action: { action: "more-info" } }]),
      "v13 #11: 'Mon énergie' heading badge must be EAST");
    assert(badgeOf("Mon compteur") === undefined, "v13 #11: 'Mon compteur' heading carries no badge");

    // 6. hero graph gated on mini-graph-card
    const hero = s1 && s1.cards.find((c) => c.type === "custom:mini-graph-card");
    assert(hero && hero.name === "Puissance totale (24 h)" && hero.hours_to_show === 24 && hero.points_per_hour === 3 &&
      hero.aggregate_func === "max" && hero.show.fill === "fade" && hero.show.points === "hover" && hero.show.state === true &&
      hero.align_state === "center" && hero.font_size === 120 && hero.min_bound_range === 1500 && hero.line_width === 2 &&
      JSON.stringify(hero.entities) === JSON.stringify([{ entity: `${P}sinsts`, name: "Puissance apparente" }]) &&
      hero.color_thresholds_transition === "smooth" && hero.grid_options.columns === "full" &&
      JSON.stringify(hero.color_thresholds.map((c) => c.value)) === "[0,2700,3600,5100]" &&
      JSON.stringify(hero.color_thresholds.map((c) => c.color)) === JSON.stringify(["#1a8f55", "#1a8f55", "#d35400", "#d64533"]),
      "v13 #6: hero 24 h mini-graph missing/wrong (fill fade, centred state, font 120, i18n series, ramp [0,2700,3600,5100])");
    assert(hero && isCaption(s1.cards[s1.cards.indexOf(hero) + 1]) && s1.cards[s1.cards.indexOf(hero) + 1].content.includes("colorée"),
      "v13 #6: expl.power_total caption must follow the hero graph");
    assert(!JSON.stringify(genAll.viewConfigs.get("apercu")).includes("Puissance (24 h)"),
      "v13 #6: the v1.2 'Puissance (24 h)' sparkline must be absorbed by the hero graph");
    const heroNo = s1No && s1No.cards.find((c) => c.type === "sensor");
    assert(heroNo && heroNo.entity === `${P}sinsts` && heroNo.graph === "line" && heroNo.hours_to_show === 24 &&
      heroNo.name === "Puissance totale (24 h)" && heroNo.icon === "mdi:flash" && isCaption(s1No.cards[s1No.cards.indexOf(heroNo) + 1]),
      "v13 #6 nodeps: hero graph must fall back to the built-in sensor line graph + caption");
    const noJson = JSON.stringify([genNo.viewConfigs.get("apercu"), genNo.viewConfigs.get("puissance")]);
    assert(!noJson.includes("custom:mini-graph-card") && !noJson.includes('"points":true') && !noJson.includes('"fade"'),
      "v13 #6 nodeps: no points/fill graph option may leak without mini-graph-card");

    // 8. STGE chips (mushroom) — prelude, divisors, explicit tap, conditional peak chip
    const chipsCard = collectCards(genAll.viewConfigs.get("apercu")).find((c) => c.type === "custom:mushroom-chips-card");
    assert(chipsCard && chipsCard.grid_options.columns === "full" && !("alignment" in chipsCard) && !chipsCard.card_mod,
      "v13 #8: mushroom-chips-card missing / wrong grid_options");
    const chips = chipsCard ? chipsCard.chips : [];
    assert(chips.length === 7, `v13 #8: expected 7 chips (6 STGE + relais, no peak chip on 013A4401/TEMPO), got ${chips.length}`);
    const chipsJson = JSON.stringify(chips);
    for (const chip of chips) {
      const templated = [chip.content, chip.icon, chip.icon_color];
      assert(chip.type === "template" && chip.tap_action && chip.tap_action.action === "more-info" && chip.entity,
        "v13 #8: every chip is a template chip with an explicit more-info tap and an entity");
      assert(templated.every((f) => f.includes("int(base=16, default=-1)") || f.includes("int(default=-1)")),
        `v13 #8: every templated chip field must carry the -1 prelude (${chip.content.slice(0, 60)}…)`);
    }
    assert(!chipsJson.includes("default=0") && !chipsJson.includes("16777216") && !chipsJson.includes("67108864"),
      "v13 #8: chips must not use default=0 nor the Tempo colour divisors");
    const stgeChips = chips.filter((c) => c.entity === `${P}status_register`);
    assert(stgeChips.length === 6, `v13 #8: expected 6 STGE chips, got ${stgeChips.length}`);
    for (const div of ["(stge // 2) % 8", "// 128", "// 64", "// 16", "// 65536", "// 256", "// 512"]) {
      assert(chipsJson.includes(div), `v13 #8: STGE divisor ${div} missing from the chips`);
    }
    assert(stgeChips[0].content.includes("Disjoncteur fermé") && stgeChips[0].content.includes("Coupure : délestage") &&
      stgeChips[0].icon.includes("mdi:electric-switch-closed") && stgeChips[0].icon_color.includes("'grey' if v < 0"),
      "v13 #8: cut-off chip must index the 8 labels and grey out when unknown");
    assert(stgeChips[5].content.includes("Producteur · injection en cours") && stgeChips[5].content.includes("Consommateur") &&
      stgeChips[5].icon.includes("mdi:solar-power-variant-outline") && stgeChips[5].icon.includes("mdi:home-lightning-bolt-outline"),
      "v13 #8: mode chip must decode producer / injecting / consumer");
    const relayChip = chips.find((c) => c.entity === `${P}relais`);
    assert(relayChip && relayChip.content.includes("namespace(") && relayChip.content.includes("8 relais virtuels — aucun activé") &&
      relayChip.content.includes("Relais fermés : {{ ns.l | join(', ') }}") && relayChip.icon.includes("mdi:toggle-switch") &&
      !relayChip.content.includes("default=0"),
      "v13 #8: relay synthesis chip missing/wrong");
    assert(relayChip && relayChip.icon.includes("'mdi:help-circle-outline' if r < 0") && relayChip.icon_color.includes("'grey' if r < 0") &&
      relayChip.icon.includes("'mdi:toggle-switch-off-outline'"),
      "v13 #8: relay chip must render the unknown state (r < 0) with the help icon, distinct from 'none active'");
    // Tempo tiles: 'white' is invisible on a light theme -> blanc = grey, unknown = disabled
    const tempoTiles = collectCards(genAll.viewConfigs.get("apercu")).filter((c) => c.type === "custom:mushroom-template-card" &&
      /rte_tempo_(couleur_actuelle|prochaine_couleur)/.test(c.entity ?? ""));
    assert(tempoTiles.length === 2 && tempoTiles.every((c) => c.icon_color.includes("'grey' if c == 'blanc'") && !c.icon_color.includes("'white'")),
      "v13 #8: Tempo tiles must not use mushroom 'white' for a blanc day");
    assert(!JSON.stringify([...genAll.viewConfigs.values()]).includes("'white'"),
      "v13 #8: no mushroom 'white' icon_color anywhere");
    assert(!collectCards(genAll.viewConfigs.get("apercu")).some((c) => c.type === "markdown" && /Relais 1|STGE brut/.test(c.content ?? "")),
      "v13 #8: overview must not carry the 8-line relay list nor the raw STGE table");
    // peak chip variants: STGE bits 28-31 non-zero, or NGTF containing EJP
    const peakFixture = structuredClone(allFixture);
    peakFixture.states[`${P}status_register`].state = "413A4401";
    const genPeak = await generateAll(peakFixture);
    const peakChips = collectCards(genPeak.viewConfigs.get("apercu")).find((c) => c.type === "custom:mushroom-chips-card").chips;
    assert(peakChips.length === 8 && peakChips.some((c) => c.content.includes("1073741824") && c.content.includes("268435456") &&
      c.content.includes("Pointe mobile") && c.content.includes("Préavis")),
      "v13 #8 STGE 413A4401: the mobile-peak chip must appear (bits 28-31 non-zero)");
    const ejpFixture = structuredClone(allFixture);
    ejpFixture.states[`${P}current_tarif`].state = "EJP";
    const genEjp = await generateAll(ejpFixture);
    assert(collectCards(genEjp.viewConfigs.get("apercu")).find((c) => c.type === "custom:mushroom-chips-card").chips
      .some((c) => c.content.includes("1073741824")),
      "v13 #8 NGTF EJP: the mobile-peak chip must appear");
    assert(!chips.some((c) => c.content.includes("1073741824")), "v13 #8: no peak chip on a plain TEMPO contract");
    assert(!collectCards(genNo.viewConfigs.get("apercu")).some((c) => c.type === "custom:mushroom-chips-card"),
      "v13 #8 nodeps: chips only with mushroom");

    // 9. chips fallback markdown (no mushroom) + Details keeps the full tables
    const s4No = sectionsOf(genNo.viewConfigs.get("apercu")).find((s) => s.cards[0].heading === "Mon compteur");
    const compact = s4No && s4No.cards.find((c) => c.type === "markdown" && c.title === "État du compteur");
    assert(compact && compact.content.includes("🟢") && compact.content.includes("int(base=16, default=-1)") &&
      compact.content.includes("namespace(") && compact.content.includes("(stge // 2) % 8") &&
      compact.content.includes("// 65536") && !compact.content.includes("default=0") &&
      compact.grid_options.columns === "full" && isCaption(s4No.cards[s4No.cards.indexOf(compact) + 1]),
      "v13 #9 nodeps: compact 'État du compteur' markdown missing/wrong (emoji lines, -1 prelude, relay namespace loop)");
    assert(!collectCards(genNo.viewConfigs.get("apercu")).some((c) => c.type === "markdown" && /Relais 1/.test(c.content ?? "")),
      "v13 #9 nodeps: overview must not carry 'Relais 1' lines");
    for (const [tag, gen] of [["all-deps", genAll], ["nodeps", genNo]]) {
      const det = collectCards(gen.viewConfigs.get("compteur"));
      assert(det.some((c) => c.type === "markdown" && /STGE brut/.test(c.content ?? "")),
        `v13 #9 ${tag}: Details keeps the full STGE table`);
      const relays = det.find((c) => c.type === "markdown" && /range\(8\)/.test(c.content ?? "") && /Relais/.test(c.content ?? ""));
      assert(relays && relays.content.includes("{{ i + 1 }}"), `v13 #9 ${tag}: Details keeps the 8-line relay list`);
      assert(relays && relays.content.includes("int(default=-1)") && relays.content.includes("{% if r < 0 %}"),
        `v13 #9 ${tag}: Details relay list must gate on an unknown register`);
      const stgeTable = det.find((c) => c.type === "markdown" && /STGE brut/.test(c.content ?? ""));
      assert(stgeTable && stgeTable.content.includes("int(base=16, default=-1)") && stgeTable.content.includes("{% if stge < 0 %}⚪") &&
        stgeTable.content.includes("{% else %}") && stgeTable.content.trimEnd().endsWith("{% endif %}"),
        `v13 #9 ${tag}: Details STGE table must sit behind the stge < 0 gate (no false all-OK decode)`);
      assert(!JSON.stringify([...gen.viewConfigs.values()]).includes("default=0"),
        `v13 #9 ${tag}: no int(default=0) may remain in any view (STGE / relais unknown must not decode as 0)`);
    }
    // tariff badge (STGE-only tempo, no RTE): guarded tempo lookups
    const noRte = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-no-rte.json"), "utf8"));
    const genNoRte = await generateAll(noRte);
    const badge = collectCards(genNoRte.viewConfigs.get("apercu")).find((c) => c.type === "markdown" && /tempo\[/.test(c.content ?? ""));
    assert(badge && badge.content.includes("int(base=16, default=-1)") && badge.content.includes("% 4 if stge >= 0 else 0]"),
      "v13 #9 no-rte: tariff badge tempo lookups must be guarded against an unknown STGE");

    // 10. records relocated into 'Mon énergie' (no 'Mes records' on the overview)
    const ovAllHeads = headings(genAll.viewConfigs.get("apercu"));
    assert(!ovAllHeads.includes("Mes records") && ovAllHeads.join("|") === "Ma puissance|Mon tarif|Mon énergie|Mon compteur",
      `v13 #10: overview headings must be exactly S1..S4 (${ovAllHeads.join("|")})`);
    const s3 = ovAllSecs.find((s) => s.cards[0].heading === "Mon énergie");
    const s3Types = s3.cards.map((c) => c.type);
    assert(s3Types[1] === "statistic" && s3Types[2] === "statistic" && isCaption(s3.cards[3]) &&
      s3.cards[1].grid_options.columns === 6 && s3.cards[2].grid_options.columns === 6,
      "v13 #10: 'Mon énergie' opens with the two half-width statistic cards + caption");
    const trophies = s3.cards.filter((c) => /^mdi:trophy/.test(c.icon ?? ""));
    assert(trophies.length === 2 && trophies.every((c) => c.grid_options.columns === 6) &&
      isCaption(s3.cards[s3.cards.indexOf(trophies[1]) + 1]),
      "v13 #10: trophies live in 'Mon énergie', half width, followed by the records caption");
    const s3No = sectionsOf(genNo.viewConfigs.get("apercu")).find((s) => s.cards[0].heading === "Mon énergie");
    assert(s3No && s3No.cards.some((c) => c.type === "markdown" && /SMAXSN|Pic du jour/.test(`${c.title ?? ""} ${c.content ?? ""}`)),
      "v13 #10 nodeps: records pedagogic markdown must sit in 'Mon énergie'");
    assert(headings(genAll.viewConfigs.get("puissance")).includes("Mes records"),
      "v13 #10: the Power view keeps its 'Mes records' group");

    // 14. warnings row
    const ovNoSecs = sectionsOf(genNo.viewConfigs.get("apercu"));
    assert(ovNoSecs[0].column_span === 3 && ovNoSecs[0].cards[0].type !== "heading" &&
      ovNoSecs[0].cards.every((c) => c.type === "markdown" && c.grid_options.columns === "full" && c.grid_options.rows === "auto"),
      "v13 #14 nodeps: the warnings row is a heading-less column_span 3 section of full-width markdown");
    assert(ovAllSecs[0].cards[0].type === "heading" && ovAllSecs[0].cards[0].heading === "Ma puissance" && !ovAllSecs[0].column_span,
      "v13 #14 all deps: no warnings row, first section is 'Ma puissance' without column_span");
    assert(!ovAllSecs.some((s) => s.column_span), "v13 #14: no column_span on the hero or any named section");

    // 15. Conso live mono (Power view S1 'En direct')
    const powAll = genAll.viewConfigs.get("puissance");
    const live = sectionsOf(powAll).find((s) => s.cards[0].heading === "En direct");
    const conso = live && live.cards.find((c) => c.type === "custom:mini-graph-card" && c.name === "Conso live (6 h)");
    assert(conso && live.cards[1] === conso && isCaption(live.cards[2]) && live.cards[2].content.includes("Deux courbes") &&
      live.cards[3].type === "custom:plotly-graph" && isCaption(live.cards[4]),
      "v13 #15: 'En direct' = Conso live + caption, then Plotly + caption");
    assert(conso && conso.hours_to_show === 6 && conso.points_per_hour === 4 && conso.aggregate_func === "avg" &&
      conso.smoothing === true && conso.line_width === 2 && conso.height === 180 && conso.icon === "mdi:pulse" &&
      JSON.stringify(conso.show) === JSON.stringify({ points: true, legend: true, labels: true, extrema: true, average: false, fill: false, state: true }) &&
      conso.grid_options.columns === "full",
      "v13 #15: Conso live mini-graph options wrong");
    assert(conso && JSON.stringify(conso.entities) === JSON.stringify([
      { entity: `${P}sinsts`, name: "Puissance apparente", color: "#d35400", unit: "VA" },
      { entity: `${P}ccasn`, name: "Charge moyenne 30 min", color: "#1a8f55", unit: "W", aggregate_func: "last", show_state: false },
    ]), `v13 #15: Conso live mono traces wrong (${JSON.stringify(conso && conso.entities)})`);
    assert(!collectCards(powAll).some((c) => c.name === "Consommation moyenne par demi-heure"),
      "v13 #15: standalone CCASN sparkline dropped in mono");

    // 16. Conso live tri (Power + Phases), CCASN sparkline kept in tri
    const T = "sensor.linky_tri_";
    const triTraces = JSON.stringify([
      { entity: `${T}total_apparent_power`, name: "Total", color: "#d35400", unit: "VA" },
      { entity: `${T}apparent_power`, name: "Phase 1", color: "#4a7fc1", unit: "VA", show_state: false },
      { entity: `${T}apparent_power_ph_b`, name: "Phase 2", color: "#1a8f55", unit: "VA", show_state: false },
      { entity: `${T}apparent_power_ph_c`, name: "Phase 3", color: "#8e5ac8", unit: "VA", show_state: false },
    ]);
    for (const path of ["puissance", "phases"]) {
      const view = genTri.viewConfigs.get(path);
      const c = collectCards(view).find((x) => x.type === "custom:mini-graph-card" && x.name === "Conso live (6 h)");
      assert(c && JSON.stringify(c.entities) === triTraces, `v13 #16 ${path}: Conso live tri traces wrong`);
      const sec = sectionsOf(view).find((s) => s.cards.includes(c));
      assert(sec && isCaption(sec.cards[sec.cards.indexOf(c) + 1]) && sec.cards[sec.cards.indexOf(c) + 1].content.includes("déséquilibre"),
        `v13 #16 ${path}: expl.conso_live_tri caption must follow the tri Conso live`);
    }
    assert(headings(genTri.viewConfigs.get("phases")).join("|") === "Conso live par phase|Par phase|Records par phase",
      `v13 #16: phases headings wrong (${headings(genTri.viewConfigs.get("phases")).join("|")})`);
    assert(collectCards(genTri.viewConfigs.get("puissance")).some((c) => c.name === "Consommation moyenne par demi-heure"),
      "v13 #16: tri keeps the CCASN sparkline");
    assert(!JSON.stringify([...genTri.viewConfigs.values()]).includes("#1abc9c"),
      "v13 #16: the old teal phase colour must be gone");
    // tri + mushroom (+ mini-graph-card): chips, relay chip, big number and the 4-trace Conso live on a three-phase install
    const triMush = structuredClone(tri);
    triMush.deps = { ...(triMush.deps ?? {}), "mushroom-template-card": true, "mini-graph-card": true };
    const genTriMush = await generateAll(triMush);
    commonAssertions("v13-tri-mushroom", triMush, genTriMush);
    const triOv = collectCards(genTriMush.viewConfigs.get("apercu"));
    const triChips = triOv.find((c) => c.type === "custom:mushroom-chips-card");
    assert(triChips && triChips.chips.length === 7 && triChips.chips.filter((c) => c.entity === `${T}status_register`).length === 6 &&
      triChips.chips.some((c) => c.entity === `${T}relais` && c.content.includes("namespace(")),
      `v13 #16 tri+mushroom: expected 6 STGE chips + relay chip (got ${triChips && triChips.chips.length})`);
    const triGaugeM = triOv.find((c) => c.type === "gauge");
    const triBig = triOv.find((c) => c.type === "custom:mushroom-template-card" && c.entity === `${T}total_apparent_power`);
    assert(triGaugeM && triBig && triGaugeM.grid_options.columns === 6 && triBig.grid_options.columns === 6 &&
      triBig.secondary.includes("abonnement") && triBig.icon_color.includes("5400") && triBig.icon_color.includes("7650") && !triBig.card_mod,
      "v13 #16 tri+mushroom: gauge half width beside the big number, thresholds 5400/7650, no card_mod without card-mod");
    const triHero = triOv.find((c) => c.type === "custom:mini-graph-card" && c.hours_to_show === 24);
    assert(triHero && triHero.entities[0].entity === `${T}total_apparent_power` && triHero.entities[0].name === "Puissance apparente",
      "v13 #16 tri+mushroom: hero graph on the total power with the i18n series name");
    const triConsoM = collectCards(genTriMush.viewConfigs.get("puissance")).find((c) => c.type === "custom:mini-graph-card" && c.name === "Conso live (6 h)");
    assert(triConsoM && JSON.stringify(triConsoM.entities) === triTraces && triConsoM.show.extrema === true,
      "v13 #16 tri+mushroom: 4-trace Conso live with extrema");

    // 17. nodeps Conso live fallback = history-graph 6 h with both entities
    const liveNo = sectionsOf(genNo.viewConfigs.get("puissance")).find((s) => s.cards[0].heading === "En direct");
    const hg = liveNo && liveNo.cards.find((c) => c.type === "history-graph" && c.hours_to_show === 6);
    assert(hg && hg.entities.map((e) => e.entity).join(",") === `${P}sinsts,${P}ccasn` && hg.title === "Conso live (6 h)" &&
      hg.grid_options.columns === "full" && isCaption(liveNo.cards[liveNo.cards.indexOf(hg) + 1]),
      "v13 #17 nodeps: Conso live must fall back to a 6 h history-graph with SINSTS + CCASN");

    // 18. thresholds() unit
    assert(JSON.stringify(mod.thresholds(6000)) === JSON.stringify({ max: 6000, warn: 3600, crit: 5100 }) &&
      JSON.stringify(mod.thresholds(null)) === JSON.stringify({ max: 9000, warn: 5400, crit: 7650 }) &&
      JSON.stringify(mod.thresholds(9000)) === JSON.stringify({ max: 9000, warn: 5400, crit: 7650 }),
      "v13 #18: thresholds() must be 60 % / 85 %");
    const bigAll = collectCards(genAll.viewConfigs.get("apercu")).find((c) => c.type === "custom:mushroom-template-card" && c.entity === `${P}sinsts`);
    assert(bigAll.card_mod && bigAll.card_mod.style.includes("4500"), "v13 #18: pulse literal stays 0.75 * prefVA");

    // 19. card_mod budget still holds with card-mod present (commonAssertions above) + chips carry none
    assert(!JSON.stringify(collectCards(genAll.viewConfigs.get("apercu")).filter((c) => c.type === "custom:mushroom-chips-card")).includes("card_mod"),
      "v13 #19: chips card carries no card_mod");

    // 20. i18n completeness for the new keys
    const tFr = mod.makeT("fr");
    const tEn = mod.makeT("en");
    const newKeys = ["head.live", "head.live_now", "head.phases_live", "head.per_phase", "head.records_phase",
      "badge.subscription", "badge.index", "card.power_total_24h", "card.conso_live", "trace.sinsts", "trace.ccasn",
      "trace.phase", "power.share", "power.over", "power.no_pref", "expl.power_total", "expl.conso_live",
      "expl.conso_live_tri", "expl.meter_chips", "chip.cutoff_labels", "chip.cutoff_short", "chip.overpower_ok",
      "chip.overpower_alert", "chip.overpower_short", "chip.overvoltage_ok", "chip.overvoltage_alert",
      "chip.overvoltage_short", "chip.cover_ok", "chip.cover_alert", "chip.cover_short", "chip.clock_ok",
      "chip.clock_alert", "chip.clock_short", "chip.consumer", "chip.producer", "chip.producer_injecting",
      "chip.mode_short", "chip.peak_none", "chip.peak_notice", "chip.peak_active", "chip.peak_short", "chip.unknown",
      "chip.unknown_all", "chip.relays_none", "chip.relays_closed", "chip.relays_short", "expl.relais",
      // v1.4b (§3)
      "card.subscription", "card.kwh_prices", "card.energy_table", "card.daily_cost", "sub.option_tempo", "sub.title_energy",
      "sub.monthly", "sub.now", "sub.per_kwh", "sub.src_grid", "sub.src_energy", "sub.assumed", "expl.subscription_grid",
      "expl.daily_cost", "expl.cost_source", "src.grid", "src.energy", "invite.trv", "invite.generic", "invite.title",
      "price.src_grid", "price.src_energy", "price.supplier_unknown"];
    for (const k of ["card.no_fault", "expl.meter_health", "expl.power24", "card.power_24h"]) {
      assert(tFr(k) === k && tEn(k) === k, `v13 #20: orphan key ${k} (dead meter-health / power24 builders) must be gone`);
    }
    assert(!readFileSync(join(here, "..", "dist", "zlinky-dashboard.js"), "utf8").includes("meterHealthJinja"),
      "v13 #20: dead meterHealthJinja must be deleted");
    const sameInBoth = ["trace.phase", "chip.mode_short", "sub.per_kwh"]; // "Phase {n}" / "Mode" are legitimately identical
    for (const k of newKeys) {
      assert(tFr(k) !== k && tEn(k) !== k && (sameInBoth.includes(k) || tFr(k) !== tEn(k)),
        `v13 #20: i18n key ${k} missing or identical in fr/en`);
    }
    assert(tFr("head.live") === "Ma puissance" && tEn("head.live") === "My power", "v13 #20: head.live renamed");
    for (const k of ["chip.peak_notice", "chip.peak_active"]) {
      assert(tFr(k).includes("{pm}") && tEn(k).includes("{pm}"), `v13 #20: ${k} must carry the {pm} placeholder`);
    }
    assert(tFr("chip.relays_closed").includes("{list}") && tFr("power.share").includes("{margin}") && tFr("power.over").includes("{over}"),
      "v13 #20: placeholder contracts");
    assert(!JSON.stringify([...genAll.viewConfigs.values()]).includes("Ma puissance en direct"),
      "v13 #20: the old 'Ma puissance en direct' heading must be gone");

    // 21. version / metadata
    const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));
    const hacs = JSON.parse(readFileSync(join(here, "..", "hacs.json"), "utf8"));
    const changelog = readFileSync(join(here, "..", "CHANGELOG.md"), "utf8");
    const readme = readFileSync(join(here, "..", "README.md"), "utf8");
    assert(mod.VERSION === pkg.version, "v13 #21: VERSION and package.json must agree");
    assert(/^## \[?1\.3\.0/m.test(changelog), "v13 #21: CHANGELOG keeps its 1.3.0 block");
    assert(hacs.homeassistant === "2024.11.0", "v13 #21: hacs.json floor must be 2024.11.0");
    assert(/use_sections/.test(readme) && /2024\.11/.test(readme) && /use_sections:\s*false/.test(readme),
      "v13 #21: README must document use_sections (default true, 2024.11 floor, opt-out)");
    assert(!/2024\.8/.test(readme), "v13 #21: README must not advertise the 2024.8 floor any more");
  } catch (err) {
    failures.push(`unhandled error: ${err.stack || err}`);
  }
  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests-v13 (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests-v13 (${checks} assertions)`);
  }
}

/* ── v1.4 PART A: watts (D0 a-d) + cos φ (D0-e) ─────────────────────────── */
{
  failures = [];
  checks = 0;
  const P = "sensor.compteur_electrique_";
  const base = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-real.json"), "utf8"));
  const NOW = Date.parse("2026-09-02T10:07:00Z");
  const N0 = 424;
  // S varies through the day (500 -> 1500 VA staircase every 2 h + a 15-min
  // step inside slots) so the time-weighted mean is really exercised.
  const sAt = (t) => 500 + 250 * (Math.floor(t / 7.2e6) % 5) + (Math.floor(t / 9e5) % 2 ? 120 : 0) + 37 * (Math.floor(t / 1.8e6) % 7);
  const histOk = synthHistory({ P, now: NOW, sinstsAt: sAt, nOf: () => N0 });
  const withHistory = (fx, history, cfg = {}) => {
    const f = structuredClone(fx);
    f.history = history;
    // the v1.4 assertions below describe the constant-N formulas
    f.config = { watts_curve: false, ...(f.config ?? {}), ...cfg };
    return f;
  };
  const S1of = (gen) => sectionsOf(gen.viewConfigs.get("apercu")).find((s) => s.cards[0].heading === "Ma puissance");
  const realOf = (gen, h = "Ma puissance réelle") => sectionsOf(gen.viewConfigs.get("puissance")).find((s) => s.cards[0].heading === h);
  const hasPy = (() => {
    try { return spawnSync(PYTHON, ["-c", "import jinja2"], { encoding: "utf8" }).status === 0; } catch (e) { return false; }
  })();
  const renderJinja = (template, states) => {
    const r = spawnSync(PYTHON, [join(here, "jinja-render.py")], { input: JSON.stringify({ template, states }), encoding: "utf8" });
    if (r.status !== 0) throw new Error(`jinja-render.py failed: ${r.stderr}`);
    return r.stdout;
  };
  try {
    // ── (a) pure estimator on synthetic history ──
    const est = mod.computeNonActiveFromHistory(histOk[`${P}sinsts`], histOk[`${P}ccasn`]);
    assert(Math.abs(est.n - N0) <= 1 && est.valid === true, `v14 a1: N expected ${N0} ± 1, got ${est.n} (valid=${est.valid}, slots=${est.slots.length})`);
    assert(est.slots.length >= 120 && est.slots.every((x, i, a) => i === 0 || x.end > a[i - 1].end),
      `v14 a1: ~144 chronological slots over 3 days (got ${est.slots.length})`);
    assert(est.slots.every((x) => Math.abs(x.cos - Math.min(1, x.p / x.s_mean)) < 0.006 && x.n >= 0 && x.s_mean >= x.p && x.p > 0),
      "v14 a1: every slot carries p, s_mean, n and cos = min(1, p / s_mean)");
    assert(est.last && est.last.end === est.slots[est.slots.length - 1].end && /^2026-09-02T10:00:00/.test(est.last.end),
      `v14 a1: last = most recent slot, end = last :00/:30 boundary <= last_changed (got ${est.last && est.last.end})`);
    const cosSorted = est.slots.map((x) => x.cos).sort((a, b) => a - b);
    const med = cosSorted[Math.floor((cosSorted.length - 1) / 2)];
    assert(Math.abs(est.cos_median - med) <= 0.01 && est.cos_p25 <= est.cos_median && est.cos_median <= est.cos_p75,
      `v14 a1: cos_median ${est.cos_median} vs expected ~${med}, p25 ${est.cos_p25} <= median <= p75 ${est.cos_p75}`);
    // slot alignment: the CCASN change published at end + 4 min maps to `end`
    const oneSlot = mod.computeNonActiveFromHistory(
      [{ s: "800", lu: (NOW - 7.2e6) / 1000 }],
      [{ s: "480", lu: (NOW - 3.6e6 + 240000) / 1000 }]);
    const expEnd = new Date(Math.floor((NOW - 3.6e6) / 1.8e6) * 1.8e6).toISOString();
    assert(oneSlot.slots.length === 1 && oneSlot.slots[0].end === expEnd && oneSlot.slots[0].cos === 0.6 && oneSlot.slots[0].s_mean === 800 && oneSlot.n === 0 && !oneSlot.valid,
      `v14 a1: single slot -> end ${expEnd}, cos 0.60, S̄ 800, N invalid (< 6 slots) (${JSON.stringify(oneSlot.slots[0])})`);
    // time-weighted mean: 400 then 1200 from mid-slot -> S̄ 800
    assert(mod.timeWeightedMean([0, 900000], [400, 1200], 0, 1.8e6) === 800 &&
      mod.timeWeightedMean([1000], [500], 0, 1.8e6) === null && mod.timeWeightedMean([-5, 3.6e6], [700, 900], 0, 1.8e6) === 700,
      "v14 a1: timeWeightedMean staircase 400/1200 -> 800, no prior sample -> null, prior sample only -> constant");
    // duplicate CCASN publications in the same slot & repeated values are not double counted
    const dup = mod.computeNonActiveFromHistory(
      [{ s: "800", lu: (NOW - 7.2e6) / 1000 }],
      [{ s: "480", lu: (NOW - 3.6e6 + 60000) / 1000 }, { s: "480", lu: (NOW - 3.6e6 + 120000) / 1000 }, { s: "480", lu: (NOW - 3.6e6 + 120000) / 1000, lc: (NOW - 3.6e6 + 60000) / 1000 }]);
    assert(dup.slots.length === 1, `v14 a1: repeated CCASN rows collapse to one slot (got ${dup.slots.length})`);
    // fix round 1: slot snapping — a CCASN row 1 s before the boundary (HA clock fast) binds to that boundary (estimator == fn)
    const snapEnd = Math.floor((NOW - 3.6e6) / 1.8e6) * 1.8e6;
    const snapped = mod.computeNonActiveFromHistory([{ s: "800", lu: (NOW - 1.08e7) / 1000 }], [{ s: "480", lu: (snapEnd - 1000) / 1000 }]);
    const notSnapped = mod.computeNonActiveFromHistory([{ s: "800", lu: (NOW - 1.08e7) / 1000 }], [{ s: "480", lu: (snapEnd - 300000) / 1000 }]);
    assert(snapped.slots.length === 1 && snapped.slots[0].end === new Date(snapEnd).toISOString() &&
      notSnapped.slots.length === 1 && notSnapped.slots[0].end === new Date(snapEnd - 1.8e6).toISOString(),
      `v14 a1 (fix 1): boundary − 1 s snaps to the boundary slot, boundary − 5 min stays in the previous one (${snapped.slots[0]?.end} / ${notSnapped.slots[0]?.end})`);
    // fix round 1: P > S̄ (noise) is CLIPPED (cos 1, n 0, kept in cos stats / last) and excluded from the N median — like the graph
    const clipRows = synthHistory({ P, now: NOW, sinstsAt: sAt, nOf: () => N0, slots: 8 });
    const lastRow = clipRows[`${P}ccasn`].reduce((a, r) => (r.lu > a.lu ? r : a));
    lastRow.s = String(Number(lastRow.s) * 3); // P way above S̄ on the last slot
    const estClip = mod.computeNonActiveFromHistory(clipRows[`${P}sinsts`], clipRows[`${P}ccasn`]);
    const clippedSlot = estClip.slots[estClip.slots.length - 1];
    assert(estClip.slots.length === 8 && clippedSlot.clipped === true && clippedSlot.cos === 1 && clippedSlot.n === 0 && estClip.last === clippedSlot &&
      Math.abs(estClip.n - N0) <= 1 && estClip.valid === true && estClip.cos_p75 >= estClip.cos_median && estClip.slots.filter((x) => x.clipped).length === 1,
      `v14 a1 (fix 1): clipped slot kept (cos 1, n 0) but N unaffected (n=${estClip.n}, slots=${estClip.slots.length}, last=${JSON.stringify(clippedSlot)})`);
    // REST-shaped rows accepted too
    const rest = mod.historyRows([{ state: "12", last_changed: "2026-09-02T09:00:00+00:00" }, { state: "unavailable", last_updated: "2026-09-02T09:01:00Z" }]);
    assert(rest.length === 2 && rest[0].v === 12 && rest[1].v === null && rest[0].t === Date.parse("2026-09-02T09:00:00Z"),
      "v14 a1: historyRows normalizes REST rows and non-numeric states");
    // < 6 slots -> N = 0
    const few = synthHistory({ P, now: NOW, sinstsAt: sAt, nOf: () => N0, slots: 4 });
    const estFew = mod.computeNonActiveFromHistory(few[`${P}sinsts`], few[`${P}ccasn`]);
    assert(estFew.n === 0 && estFew.valid === false && estFew.slots.length === 4 && estFew.cos_median !== null,
      `v14 a2: < 6 slots -> N = 0 but slots/cos still reported (n=${estFew.n}, slots=${estFew.slots.length})`);
    // wide IQR -> N = 0
    const wide = synthHistory({ P, now: NOW, sinstsAt: () => 1200, nOf: (end) => ((end / 1.8e6) % 2 ? 150 : 900) });
    const estWide = mod.computeNonActiveFromHistory(wide[`${P}sinsts`], wide[`${P}ccasn`]);
    assert(estWide.n === 0 && estWide.valid === false && estWide.slots.length > 6,
      `v14 a3: alternating 150/900 VAR -> IQR/median > 0.35 -> N = 0 (n=${estWide.n}, n_p25=${estWide.n_p25}, n_p75=${estWide.n_p75})`);
    // no SINSTS sample before a slot start -> slot ignored; no history at all -> N = 0
    const late = mod.computeNonActiveFromHistory([{ s: "800", lu: (NOW - 1.8e6 + 60000) / 1000 }], [{ s: "480", lu: (NOW - 60000) / 1000 }]);
    assert(late.slots.length === 0 && late.n === 0, "v14 a1: slot without an initial SINSTS sample is ignored");
    assert(mod.computeNonActiveFromHistory(undefined, null).n === 0, "v14 a1: empty history -> N = 0");

    // ── estimateNonActivePower: WS call shape, error, timeout, cache, options ──
    const ctxFor = (opts = {}) => ({
      discovery: { found: true, device_id: "dev1", powerEntity: `${P}sinsts`, map: { active_power: `${P}ccasn` } },
      options: opts,
    });
    const hassOk = makeHass(withHistory(base, histOk));
    const store = new Map();
    const mapStore = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v) };
    const r1 = await mod.estimateNonActivePower(hassOk, ctxFor(), { now: NOW, storage: mapStore });
    assert(r1.source === "history" && Math.abs(r1.n - N0) <= 1 && r1.valid && r1.computed_at === NOW && r1.slots.length >= 120 && r1.last && r1.cos_median > 0,
      `v14 a4: first call fetches history (source=${r1.source}, n=${r1.n})`);
    const call = hassOk.wsCalls.find((m) => m.type === "history/history_during_period");
    assert(call && JSON.stringify(call.entity_ids) === JSON.stringify([`${P}sinsts`, `${P}ccasn`]) && call.minimal_response === true &&
      call.no_attributes === true && call.significant_changes_only === false &&
      Date.parse(call.end_time) === NOW && NOW - Date.parse(call.start_time) === 3 * 86400000,
      `v14 a4: history WS message shape (${JSON.stringify(call)})`);
    assert(store.size === 1 && [...store.keys()][0] === `${mod.NONACTIVE_CACHE_KEY}:dev1`,
      `v14 a4: cache key suffixed by device_id (${[...store.keys()]})`);
    const cached = JSON.parse(store.get(`${mod.NONACTIVE_CACHE_KEY}:dev1`));
    assert(cached.n === r1.n && cached.computed_at === NOW && Array.isArray(cached.slots) && cached.last && "cos_median" in cached && "cos_p25" in cached && "cos_p75" in cached,
      "v14 a4: cache payload carries n, computed_at, slots, last, cos_*");
    const hass2 = makeHass(withHistory(base, "error"));
    const r2 = await mod.estimateNonActivePower(hass2, ctxFor(), { now: NOW + 3600000, storage: mapStore });
    assert(r2.source === "cache" && r2.n === r1.n && r2.last && r2.cos_median === r1.cos_median && r2.slots.length === r1.slots.length,
      `v14 a4: within 12 h the cache answers without a WS call (source=${r2.source})`);
    assert(!hass2.wsCalls.some((m) => m.type === "history/history_during_period"), "v14 a4: cache hit -> no history call");
    const r3 = await mod.estimateNonActivePower(hass2, ctxFor(), { now: NOW + 13 * 3600000, storage: mapStore });
    assert(r3.source === "error" && r3.n === 0 && r3.slots.length === 0, `v14 a4: expired cache + WS error -> N = 0, source error (${r3.source})`);
    const r4 = await mod.estimateNonActivePower(makeHass(withHistory(base, "hang")), ctxFor(), { now: NOW, storage: null, timeoutMs: 20 });
    assert(r4.source === "error" && r4.n === 0, `v14 a4: hanging WS -> timeout -> N = 0 (${r4.source})`);
    const r5 = await mod.estimateNonActivePower(makeHass(withHistory(base, histOk)), ctxFor(), { now: NOW, storage: throwingStorage });
    assert(r5.source === "history" && Math.abs(r5.n - N0) <= 1, "v14 a4: a throwing localStorage never blocks the estimate");
    const r6 = await mod.estimateNonActivePower(makeHass(withHistory(base, histOk)), ctxFor({ non_active_var: 300 }), { now: NOW, storage: null });
    const r7 = await mod.estimateNonActivePower(makeHass(withHistory(base, histOk)), ctxFor({ non_active_var: 0 }), { now: NOW, storage: null });
    const hass8 = makeHass(withHistory(base, histOk));
    const r8 = await mod.estimateNonActivePower(hass8, ctxFor({ non_active_var: "abc" }), { now: NOW, storage: null });
    assert(r6.source === "option" && r6.n === 300 && r7.source === "off" && r7.n === 0 && r8.source === "history" && Math.abs(r8.n - N0) <= 1,
      `v14 a4: non_active_var number / 0 / invalid (${r6.source}/${r7.source}/${r8.source})`);
    const noC = await mod.estimateNonActivePower(hassOk, { discovery: { found: true, powerEntity: `${P}sinsts`, map: {} }, options: {} }, { now: NOW, storage: null });
    assert(noC.source === "none" && noC.n === 0, "v14 a4: no CCASN -> nothing to estimate");
    // invalid (short) history is cached with the short TTL only
    const storeShort = new Map();
    const mapShort = { getItem: (k) => (storeShort.has(k) ? storeShort.get(k) : null), setItem: (k, v) => storeShort.set(k, v) };
    await mod.estimateNonActivePower(makeHass(withHistory(base, few)), ctxFor(), { now: NOW, storage: mapShort });
    const rs1 = await mod.estimateNonActivePower(makeHass(withHistory(base, few)), ctxFor(), { now: NOW + 30 * 60000, storage: mapShort });
    const rs2 = await mod.estimateNonActivePower(makeHass(withHistory(base, few)), ctxFor(), { now: NOW + 2 * 3600000, storage: mapShort });
    assert(rs1.source === "cache" && rs2.source === "history", `v14 a4: invalid estimate cached 1 h only (${rs1.source}/${rs2.source})`);
    // options validation
    const tFr = mod.makeT("fr");
    const vw = mod.validateOptions({ non_active_var: "abc", active_power_entity: "not an id" }, tFr).warnings.join("\n");
    assert(vw.includes("`non_active_var`") && vw.includes("`active_power_entity`"), "v14 a4: validateOptions flags bad non_active_var / active_power_entity");
    assert(mod.validateOptions({ non_active_var: "auto", active_power_entity: "sensor.x" }, tFr).warnings.length === 0 &&
      mod.validateOptions({ non_active_var: 0 }, tFr).warnings.length === 0 && mod.validateOptions({ non_active_var: 424.5 }, tFr).warnings.length === 0,
      "v14 a4: valid non_active_var / active_power_entity raise no warning");
    // fix round 1: only a plain number / decimal string is accepted — never a boolean, null, hex or padded string
    for (const bad of [true, false, null, "0x10", " 12 ", "", "1e3", -1, NaN, Infinity, [424], { n: 424 }]) {
      assert(mod.validateOptions({ non_active_var: bad }, tFr).warnings.join("\n").includes("`non_active_var`"),
        `v14 a4 (fix 1): non_active_var ${JSON.stringify(bad)} must be flagged`);
    }
    assert(mod.parseNonActiveVar("424.5") === 424.5 && mod.parseNonActiveVar(0) === 0 && mod.parseNonActiveVar(true) === null && mod.parseNonActiveVar(null) === null,
      "v14 a4 (fix 1): parseNonActiveVar");
    assert((await mod.estimateNonActivePower(makeHass(withHistory(base, histOk)), ctxFor({ non_active_var: true }), { now: NOW, storage: null })).source !== "option",
      "v14 a4 (fix 1): non_active_var: true is not N = 1 VAR");

    // ── v2.0: by default the same history carries a fitted curve, used everywhere ──
    {
      const genC = await generateAll(withHistory(base, histOk, { watts_curve: true, own_cards: true }));
      const naC = genC.dash.views[0].strategy.discovery.nonActive;
      const heroC = collectCards(genC.viewConfigs.get("apercu")).find((c) => c.type === "custom:zlinky-hero-card");
      assert(naC.curve && naC.curve.err < 0.05 && naC.curve.lo < naC.curve.hi && heroC && JSON.stringify(heroC.watts_curve) === JSON.stringify(naC.curve),
        `v20 watts curve: fitted on the history and handed to the hero (${JSON.stringify(naC.curve)})`);
      const allC = JSON.stringify([...genC.viewConfigs.values()]);
      assert(allC.includes(`<= ${naC.curve.hi} else`) && allC.includes(`y <= ${naC.curve.hi} ? Math.min(y, ${naC.curve.a} * y + ${naC.curve.b})`) && !allC.includes(`- ${naC.n}**2`) && !allC.includes(`- ${naC.n} * ${naC.n}`),
        "v20 watts curve: every Jinja and Plotly watts formula uses the curve, none the constant N");
      assert(allC.includes("demi-heure par demi-heure"), "v20 watts curve: the caption says where the estimate comes from");
      const genK = await generateAll(withHistory(base, histOk, { own_cards: true }));
      assert(!collectCards(genK.viewConfigs.get("apercu")).find((c) => c.type === "custom:zlinky-hero-card").watts_curve && JSON.stringify([...genK.viewConfigs.values()]).includes(`- ${naC.n}**2`),
        "v20 watts_curve: false restores the constant-N model");
    }

    // ── (b) generated dashboard with history: watts primary, captions, cos φ card ──
    const fxAll = withHistory(base, histOk);
    fxAll.deps = { ...(fxAll.deps ?? {}), "card-mod": true };
    const genH = await generateAll(fxAll);
    commonAssertions("v14-history", fxAll, genH);
    const dH = genH.dash.views[0].strategy.discovery;
    assert(dH.nonActive && dH.nonActive.source === "history" && Math.abs(dH.nonActive.n - N0) <= 1,
      `v14 b: dashboard strategy computes N once and passes it to nested views (${JSON.stringify(dH.nonActive && { n: dH.nonActive.n, source: dH.nonActive.source })})`);
    assert(genH.hass.wsCalls.filter((m) => m.type === "history/history_during_period").length === 1,
      `v14 b: exactly ONE history call for the whole dashboard (got ${genH.hass.wsCalls.filter((m) => m.type === "history/history_during_period").length})`);
    // fix round 1: the discovery blob (copied into every nested view) carries no per-slot array
    assert(!("slots" in dH.nonActive) && dH.nonActive.slot_count >= 120 && dH.nonActive.last && dH.nonActive.cos_median > 0 &&
      genH.viewConfigs.size > 0 && ![...genH.dash.views].some((v) => JSON.stringify(v.strategy?.discovery?.nonActive ?? {}).includes('"slots"')),
      `v14 b (fix 1): discovery.nonActive is compact (slot_count ${dH.nonActive.slot_count}, keys ${Object.keys(dH.nonActive).join(",")})`);
    const nStr = String(dH.nonActive.n);
    const s1 = S1of(genH);
    const big = s1.cards[2];
    // fix round 1: '≈ ' and ' W' live INSIDE the conditional (unavailable -> bare '—', never '≈ — W')
    const wattsRe = new RegExp(`^\\{% set s = states\\('${P}sinsts'\\) %\\}\\{\\{ \\('≈ ' ~ \\(\\(\\[ \\(s \\| float\\)\\*\\*2 - ${nStr.replace(".", "\\.")}\\*\\*2, 0 \\] \\| max\\) \\| sqrt \\| round\\) ~ ' W'\\) if is_number\\(s\\) else '—' \\}\\}$`);
    assert(big.type === "custom:mushroom-template-card" && wattsRe.test(big.primary),
      `v14 b: big number primary must be the ≈ W Jinja with the real N (${big.primary})`);
    assert(big.secondary.startsWith(`{% set p = states('${P}sinsts') | float(0) %}`) && big.secondary.includes("{{ p | int }} VA · ") &&
      big.secondary.includes("6 kVA") && big.secondary.includes("marge") && big.entity === `${P}sinsts`,
      "v14 b: big number secondary = VA · share of the contract");
    assert(!JSON.stringify(genH.viewConfigs.get("apercu")).includes("| max(0)"), "v14 b: never `| max(0)` — max applies to a list");
    const cap = s1.cards[3];
    assert(isCaption(cap) && new RegExp(`puissance non active ≈ ${Math.round(dH.nonActive.n)} VAR mesurée sur 3 jours`).test(cap.content) && cap.content.includes("ce que voit le disjoncteur"),
      `v14 b: watts caption with the real N + gauge line (${cap.content})`);
    const cos = s1.cards[4];
    assert(cos && cos.type === "custom:mushroom-template-card" && cos.icon === "mdi:sine-wave" && cos.grid_options.columns === 6 &&
      cos.primary === `cos φ {% set s = states('${P}sinsts') | float(0) %}{{ '≈ ' ~ (((([1 - (${nStr} / s)**2, 0] | max) | sqrt) | round(2)) | replace('.', ',')) if s > ${nStr} else '—' }}`,
      `v14 e2: cos φ card after the watts caption, half width, model Jinja (${cos && cos.primary})`);
    assert(cos.secondary.startsWith("Facteur de puissance (estimé) · dernière demi-heure mesurée : 0,") &&
      /\((?:[^()·]+ )?\d\d h \d\d · \d+ W \/ \d+ VA\) · typique 3 j : 0,\d\d$/.test(cos.secondary),
      `v14 e2: static secondary = last slot + 3-day median (${cos.secondary})`);
    assert(cos.icon_color.includes("c >= 0.9") && cos.icon_color.includes("c >= 0.7") && cos.icon_color.includes("'grey'") && cos.card_mod,
      "v14 e2: informative colour ramp 0.9 / 0.7 / grey");
    assert(isCaption(s1.cards[5]) && s1.cards[5].content.includes("cos φ = puissance active ÷ apparente") && s1.cards[6].type === "custom:mini-graph-card",
      "v14 e2: cos φ caption then the hero graph");
    const gauge = s1.cards[1];
    assert(gauge.type === "gauge" && gauge.unit === "VA" && gauge.max === 6000 && gauge.entity === `${P}sinsts`,
      "v14 b: gauge stays on VA vs PREF (built-in gauge cannot template a %) — documented deviation");
    const trophies = collectCards(genH.viewConfigs.get("apercu")).filter((c) => /^mdi:trophy/.test(c.icon ?? ""));
    assert(trophies.length === 2 && trophies.every((c) => /^\{% set s = states\('sensor\.compteur_electrique_smaxsn(_1)?'\) %\}\{\{ \('≈ ' ~ .* ~ ' W'\) if is_number\(s\) else '—' \}\}$/.test(c.primary) &&
      c.primary.includes(`${nStr}**2`) && c.secondary.includes("VA · {{ pct }} % de votre abonnement 6 kVA")),
      `v14 b: trophies show ≈ W primary and VA · % secondary (${trophies.map((c) => c.primary).join(" | ")})`);
    const bigJson = JSON.stringify(genH.viewConfigs.get("apercu"));
    assert(!/\| int\(0\) \}\} VA"/.test(bigJson) || bigJson.includes("VA ·"), "v14 b: no bare VA primary left on the overview");

    // ── (c) Power view: real vs apparent (W), power factor graph, YAML card ──
    const real = realOf(genH);
    assert(real && real.cards.length === 6, `v14 c: 'Ma puissance réelle' = 2 graphs + captions + YAML card (${real && real.cards.length})`);
    const rva = real.cards[1];
    const n2 = `${dH.nonActive.n} * ${dH.nonActive.n}`; // fix round 1: emitted as `N * N`, never a float artefact
    assert(rva.type === "custom:plotly-graph" && rva.title === "Puissance réelle vs apparente (24 h)" && rva.hours_to_show === 24 &&
      rva.entities[0].entity === `${P}sinsts` && rva.entities[0].unit_of_measurement === "W" &&
      rva.entities[0].filters[0].map_y_numbers === `Math.sqrt(Math.max(0, y * y - ${n2}))` && rva.entities[0].name === "Puissance active (estimée)" &&
      rva.entities[1].entity === `${P}ccasn` && rva.entities[1].unit_of_measurement === "W" && rva.layout.yaxis.title === "W",
      `v14 c: real vs apparent Plotly card wrong (${JSON.stringify(rva.entities)})`);
    assert(isCaption(real.cards[2]) && real.cards[2].content.includes(`puissance non active ${Math.round(dH.nonActive.n)} VAR`), "v14 c: real-vs-apparent caption with N");
    const pf = real.cards[3];
    assert(pf.type === "custom:plotly-graph" && pf.title === "Facteur de puissance (3 j)" && pf.hours_to_show === 72 &&
      JSON.stringify(pf.layout.yaxis.range) === "[0,1.05]" && pf.entities.length === 3,
      "v14 e3: power factor graph (72 h, y range [0, 1.05], 3 traces)");
    assert(pf.entities[0].entity === `${P}sinsts` && pf.entities[0].internal === true && JSON.stringify(pf.entities[0].filters) === JSON.stringify([{ store_var: "s" }]),
      "v14 e3 (v): trace 1 = SINSTS internal + store_var s FIRST");
    assert(pf.entities[1].entity === `${P}ccasn` && typeof pf.entities[1].filters[0].fn === "string" && !pf.entities[1].filters[0].fn.startsWith("$") &&
      pf.entities[1].unit_of_measurement === "" && pf.entities[1].name === "cos φ mesuré (30 min)" && pf.entities[1].mode === "lines+markers" && pf.entities[1].line.color === "#8e5ac8",
      "v14 e3: trace 2 = CCASN through a plain-string fn filter");
    assert(pf.entities[2].entity === `${P}sinsts` && pf.entities[2].name === "cos φ estimé (modèle)" && pf.entities[2].line.dash === "dot" && pf.entities[2].line.color === "#d35400" &&
      pf.entities[2].filters[0].map_y_numbers.includes(`1 - ${n2} / (y * y)`) && !/\d\.\d{6,}/.test(pf.entities[2].filters[0].map_y_numbers),
      "v14 e3: trace 3 = model cos φ, dotted #d35400");
    assert(isCaption(real.cards[4]) && real.cards[4].content.includes("mesuré = courbe de charge Enedis ÷ moyenne des VA"), "v14 e3: cos graph caption");
    const yamlCard = real.cards[5];
    assert(yamlCard.type === "markdown" && yamlCard.title === "Pour des courbes en W" && yamlCard.content.includes("{% raw %}") && yamlCard.content.includes("{% endraw %}") &&
      yamlCard.content.includes("unique_id: zlinky_one_active_power") && yamlCard.content.includes(`(states('${P}sinsts') | float(0))**2 - ${nStr}**2, 0 ] | max) | sqrt | round`) &&
      yamlCard.content.includes("state_class: measurement") && yamlCard.content.includes("device_class: power") && yamlCard.content.includes("TODO") === false,
      "v14 c: template-sensor YAML card with the real N inside {% raw %}");
    const lc = collectCards(genH.viewConfigs.get("puissance")).find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "current_day");
    assert(lc && lc.entities[0].filters[0].map_y_numbers === `Math.sqrt(Math.max(0, y * y - ${n2}))` && lc.entities[1].filters[0].map_y_numbers && lc.layout.yaxis.title === "W" &&
      lc.entities[0].unit_of_measurement === "W" && lc.entities[1].hovertemplate.includes(" W "),
      "v14 c: load curve today/yesterday converted to W");

    // ── (ii) compile the emitted fn and run it on synthetic data ──
    const fn = new Function("return " + pf.entities[1].filters[0].fn)();
    const D = (ms) => new Date(ms);
    const T0 = Date.parse("2026-09-02T08:00:00Z"); // a :00 boundary
    const run = (xs, ys, s) => fn({ xs: xs.map(D), ys, vars: { s: { xs: s.xs.map(D), ys: s.ys } } });
    const nominal = run([T0 + 1.8e6 + 240000], [480], { xs: [T0 - 60000], ys: [800] });
    assert(nominal.xs.length === 1 && +nominal.xs[0] === T0 + 1.8e6 && Math.abs(nominal.ys[0] - 0.6) < 1e-9 && nominal.xs[0] instanceof Date,
      `v14 e4 fn nominal: S 800 / P 480 -> 0.60 at slot end (${JSON.stringify(nominal)})`);
    const stair = run([T0 + 1.8e6 + 240000], [640], { xs: [T0 - 60000, T0 + 9e5], ys: [400, 1200] });
    assert(stair.ys.length === 1 && Math.abs(stair.ys[0] - 0.8) < 1e-9, `v14 e4 fn staircase: 400 then 1200 mid-slot -> S̄ 800 -> 640/800 = 0.80 (${JSON.stringify(stair.ys)})`);
    const noPrior = run([T0 + 1.8e6 + 240000], [480], { xs: [T0 + 60000], ys: [800] });
    assert(noPrior.xs.length === 0 && noPrior.ys.length === 0, "v14 e4 fn: no sample before the slot start -> point ignored");
    const clip = run([T0 + 1.8e6 + 240000], [900], { xs: [T0 - 60000], ys: [800] });
    assert(clip.ys.length === 1 && clip.ys[0] === 1, "v14 e4 fn: P > S̄ -> clipped to 1");
    const unav = run([T0 + 1.8e6 + 240000, T0 + 3.6e6 + 240000], ["unavailable", "400"], { xs: [T0 - 60000, T0 + 1.8e6 + 60000], ys: [800, "unavailable"] });
    assert(unav.ys.length === 1 && Math.abs(unav.ys[0] - 0.5) < 1e-9, `v14 e4 fn: 'unavailable' in ys (CCASN or SINSTS) ignored (${JSON.stringify(unav.ys)})`);
    const empty = run([], [], { xs: [], ys: [] });
    assert(JSON.stringify(empty) === '{"xs":[],"ys":[]}', "v14 e4 fn: empty xs -> {xs: [], ys: []}");
    const zeroP = run([T0 + 1.8e6 + 240000], [0], { xs: [T0 - 60000], ys: [800] });
    assert(zeroP.ys.length === 0, "v14 e4 fn: P <= 0 ignored");
    assert(fn({ xs: [D(T0 + 1.8e6)], ys: [480], vars: {} }).ys.length === 0, "v14 e4 fn: missing vars.s -> no point, no throw");
    // fix round 1: several CCASN rows in one slot -> ONE point (last wins), like the estimator's Map keyed by slot end
    const twoRows = run([T0 + 1.8e6 + 60000, T0 + 1.8e6 + 120000], [480, 400], { xs: [T0 - 60000], ys: [800] });
    assert(twoRows.xs.length === 1 && +twoRows.xs[0] === T0 + 1.8e6 && Math.abs(twoRows.ys[0] - 0.5) < 1e-9,
      `v14 e4 fn (fix 1): two CCASN rows in one slot -> one point, last value (${JSON.stringify(twoRows.ys)})`);
    // fix round 1: a row 1 s BEFORE the :30 boundary (clock skew) snaps to that boundary, one 5 min before does not
    const skew = run([T0 + 1.8e6 - 1000], [480], { xs: [T0 - 60000], ys: [800] });
    const noSkew = run([T0 + 1.8e6 - 300000], [480], { xs: [T0 - 2e6], ys: [800] });
    assert(skew.xs.length === 1 && +skew.xs[0] === T0 + 1.8e6 && noSkew.xs.length === 1 && +noSkew.xs[0] === T0,
      `v14 e4 fn (fix 1): boundary − 1 s snaps forward, boundary − 5 min stays in the previous slot (${+skew.xs[0]} / ${+noSkew.xs[0]})`);

    // ── (iii) Jinja renders (N fixed at 424 via non_active_var) ──
    const fx424 = withHistory(base, "error", { non_active_var: 424 });
    fx424.deps = { ...(fx424.deps ?? {}), "card-mod": true };
    const gen424 = await generateAll(fx424);
    commonAssertions("v14-n424", fx424, gen424);
    assert(!gen424.hass.wsCalls.some((m) => m.type === "history/history_during_period"), "v14 (iii): non_active_var set -> no history call");
    const s1b = S1of(gen424);
    const big424 = s1b.cards[2];
    const cos424 = s1b.cards[4];
    assert(cos424 && cos424.type === "custom:mushroom-template-card" && cos424.secondary.includes("modèle fixé manuellement (`non_active_var`: 424 VAR)") &&
      !cos424.secondary.includes("aucune demi-heure mesurée"),
      `v14 (iii): with a fixed N (history never read) the cos φ card says 'manual', not 'no slot yet' (fix round 1) (${cos424 && cos424.secondary})`);
    assert(isCaption(s1b.cards[3]) && s1b.cards[3].content.includes("fixée à 424 VAR"), "v14 (iii): option caption variant");
    if (hasPy) {
      const st = (v) => ({ [`${P}sinsts`]: v, [`${P}pref`]: "6", [`${P}smaxsn`]: v });
      assert(renderJinja(big424.primary, st("770")) === "≈ 643 W", `v14 (iii) Jinja W: 770 VA / N 424 -> ≈ 643 W (${renderJinja(big424.primary, st("770"))})`);
      assert(renderJinja(big424.primary, st("400")) === "≈ 0 W", "v14 (iii) Jinja W: S < N -> 0 W (max with 0)");
      assert(renderJinja(big424.primary, st("unavailable")) === "—" && renderJinja(big424.primary, st("unknown")) === "—",
        `v14 (iii) Jinja W: unavailable / unknown -> bare — (fix round 1, was '≈ — W') (${renderJinja(big424.primary, st("unavailable"))})`);
      assert(renderJinja(big424.secondary, st("577")) === "577 VA · 10 % de votre abonnement 6 kVA · marge 5423 VA",
        `v14 (iii) Jinja secondary (${renderJinja(big424.secondary, st("577"))})`);
      const cosPrim = cos424.primary;
      assert(renderJinja(cosPrim, st("770")) === "cos φ ≈ 0,83", `v14 (iii) Jinja cos φ: 770 -> ≈ 0,83 (fr decimal comma, matches the secondary) (${renderJinja(cosPrim, st("770"))})`);
      assert(renderJinja(cosPrim, st("400")) === "cos φ —", `v14 (iii) Jinja cos φ: 400 <= N -> — (${renderJinja(cosPrim, st("400"))})`);
      assert(renderJinja(cos424.icon_color, st("770")) === "orange" && renderJinja(cos424.icon_color, st("3000")) === "green" && renderJinja(cos424.icon_color, st("400")) === "grey",
        "v14 (iii) Jinja cos φ colours 0.83 orange / 0.99 green / — grey");
      const troph = collectCards(gen424.viewConfigs.get("apercu")).find((c) => c.icon === "mdi:trophy");
      assert(renderJinja(troph.primary, st("770")) === "≈ 643 W" && renderJinja(troph.primary, st("unavailable")) === "—" &&
        renderJinja(troph.secondary, st("770")).startsWith("Pic du jour — 770 VA · 13 % de votre abonnement 6 kVA"),
        `v14 (iii) Jinja trophy (${renderJinja(troph.secondary, st("770"))})`);
    } else {
      console.log("   (v14 (iii): python3 + jinja2 unavailable — Jinja render checks skipped)");
    }

    // ── (iv) N = 0 (no history) -> no cos φ card, no model trace, no YAML card ──
    const gen0 = await generateAll(withHistory(base, {}));
    const d0 = gen0.dash.views[0].strategy.discovery;
    assert(d0.nonActive.n === 0 && d0.nonActive.source === "history" && !d0.nonActive.valid, "v14 (iv): empty history -> N = 0");
    const s10 = S1of(gen0);
    assert(!collectCards(gen0.viewConfigs.get("apercu")).some((c) => c.icon === "mdi:sine-wave" && /cos φ/.test(c.primary ?? c.content ?? "")),
      "v14 (iv): N = 0 and no active_power_entity -> NO cos φ card");
    assert(isCaption(s10.cards[3]) && s10.cards[3].content.includes("pas encore assez d'historique") && s10.cards[4].type === "custom:mini-graph-card",
      "v14 (iv): N = 0 caption then the hero graph directly");
    assert(s10.cards[2].primary === `{% set s = states('${P}sinsts') %}{{ ('≈ ' ~ (s | float | round) ~ ' W') if is_number(s) else '—' }}`,
      `v14 (iv): N = 0 -> W ≈ VA primary (${s10.cards[2].primary})`);
    const real0 = realOf(gen0);
    const pf0 = real0.cards.find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === 72);
    const rva0 = real0.cards.find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === 24);
    assert(pf0 && pf0.entities.length === 2 && rva0 && rva0.entities[0].name === "Puissance apparente (≈ W)" && rva0.entities[0].filters.length === 0 &&
      !real0.cards.some((c) => c.title === "Pour des courbes en W"),
      "v14 (iv): N = 0 -> measured cos φ graph only, raw VA trace labelled ≈ W, no YAML card");
    // fix round 1: captions never describe a model that is not there ('0 VAR' / 'estimé = modèle …')
    {
      const caps = real0.cards.filter((c) => isCaption(c)).map((c) => c.content);
      assert(caps.some((c) => c.includes("pas de modèle pour l'instant")) && caps.some((c) => c.includes("pas de courbe « modèle »")) &&
        !caps.some((c) => /0 VAR|estimé = modèle/.test(c)),
        `v14 (iv) fix 1: N = 0 -> 'no model' captions under the real-vs-apparent and cos φ graphs (${caps.join(" | ")})`);
      const capsH = realOf(genH).cards.filter((c) => isCaption(c)).map((c) => c.content);
      assert(capsH.some((c) => c.includes(`puissance non active ${Math.round(dH.nonActive.n)} VAR`)) && capsH.some((c) => c.includes("estimé = modèle appliqué")),
        "v14 (iv) fix 1: with a valid N the model captions stay");
    }
    // non_active_var: 0 -> forced W ≈ VA, no history call
    const genOff = await generateAll(withHistory(base, histOk, { non_active_var: 0 }));
    assert(!genOff.hass.wsCalls.some((m) => m.type === "history/history_during_period") && S1of(genOff).cards[3].content.includes("conversion désactivée") &&
      !collectCards(genOff.viewConfigs.get("apercu")).some((c) => c.icon === "mdi:sine-wave" && /cos φ/.test(c.primary ?? "")),
      "v14 (iv): non_active_var: 0 -> no history call, off caption, no cos φ card");
    // nodeps + history: markdown cos φ fallback, no custom cards
    const nodeps = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-nodeps.json"), "utf8"));
    const fxNo = withHistory(nodeps, histOk);
    const genNoH = await generateAll(fxNo);
    commonAssertions("v14-nodeps-history", fxNo, genNoH);
    const s1No = S1of(genNoH);
    const cosNo = s1No.cards.find((c) => c.type === "markdown" && c.title === "Facteur de puissance");
    assert(cosNo && cosNo.grid_options.columns === 6 && cosNo.content.startsWith("## cos φ {% set s") && cosNo.content.includes("dernière demi-heure mesurée") &&
      isCaption(s1No.cards[s1No.cards.indexOf(cosNo) + 1]),
      "v14 e2 nodeps: markdown fallback cos φ card, half width, + caption");
    assert(!collectCards(genNoH.viewConfigs.get("puissance")).some((c) => c.type === "custom:plotly-graph") &&
      realOf(genNoH).cards.slice(1).every((c) => c.type === "markdown"),
      "v14 e3 nodeps: no Plotly -> no cos φ / W graphs (only the YAML markdown remains)");
    assert(realOf(genNoH) && realOf(genNoH).cards.length === 2 && realOf(genNoH).cards[1].title === "Pour des courbes en W",
      "v14 c nodeps: the YAML helper card is still offered without Plotly");

    // ── active_power_entity: option, auto-detect (friendly_name / unique_id), missing ──
    const AP = "sensor.puissance_active_estimee";
    const fxAp = withHistory(base, histOk, { active_power_entity: AP });
    fxAp.states[AP] = { state: "470", attributes: { unit_of_measurement: "W", device_class: "power", state_class: "measurement", friendly_name: "Puissance active estimée" } };
    fxAp.deps = { ...(fxAp.deps ?? {}), "card-mod": true };
    const genAp = await generateAll(fxAp);
    commonAssertions("v14-active-power-entity", fxAp, genAp);
    const dAp = genAp.dash.views[0].strategy.discovery;
    assert(dAp.activePowerEntity === AP, `v14 c: active_power_entity resolved (${dAp.activePowerEntity})`);
    const s1Ap = S1of(genAp);
    assert(s1Ap.cards[2].primary === `{% set p = states('${AP}') %}{{ ((p | int) ~ ' W') if is_number(p) else '—' }}` && s1Ap.cards[2].entity === AP && s1Ap.cards[2].secondary.includes("VA · "),
      `v14 c: big number reads the W sensor, no ≈ (${s1Ap.cards[2].primary})`);
    assert(s1Ap.cards[1].type === "gauge" && s1Ap.cards[1].entity === `${P}sinsts`, "v14 c: the gauge is the only card NOT switched to the W sensor");
    assert(isCaption(s1Ap.cards[3]) && s1Ap.cards[3].content.includes(`\`${AP}\``), "v14 c: caption names the sensor");
    const cosAp = s1Ap.cards[4];
    assert(cosAp && cosAp.primary === `cos φ {% set s = states('${P}sinsts') %}{% set p = states('${AP}') %}{{ (([(p | float) / (s | float), 1] | min) | round(2) | replace('.', ',')) if is_number(s) and is_number(p) and (s | float(0)) > 0 else '—' }}` &&
      cosAp.secondary.startsWith("Facteur de puissance (mesuré)") && cosAp.entity === AP,
      `v14 e2: measured cos φ variant = P_entity / S, min 1, S > 0 (${cosAp && cosAp.primary})`);
    const realAp = realOf(genAp);
    const rvaAp = realAp.cards.find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === 24);
    assert(rvaAp.entities[0].entity === AP && !(rvaAp.entities[0].filters || []).length && rvaAp.entities[0].name === "Puissance active (capteur)" && !realAp.cards.some((c) => c.title === "Pour des courbes en W"),
      "v14 c: real-vs-apparent uses the W sensor as is, no YAML card any more");
    assert(realAp.cards.some((c) => isCaption(c) && c.content.includes(`Votre capteur \`${AP}\` (W)`)) &&
      !realAp.cards.some((c) => isCaption(c) && /convertis en W par le modèle|0 VAR/.test(c.content)),
      "v14 c (fix 1): real-vs-apparent caption names the sensor, not the model");
    const lcAp = collectCards(genAp.viewConfigs.get("puissance")).find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "current_day");
    assert(lcAp.entities[0].entity === AP && lcAp.entities[1].entity === AP && lcAp.entities[1].statistic === "mean" && !(lcAp.entities[0].filters || []).length,
      "v14 c: load curve on the W sensor (hourly-mean ghost since it has state_class measurement)");
    if (hasPy) {
      assert(renderJinja(cosAp.primary, { [`${P}sinsts`]: "770", [AP]: "470" }) === "cos φ 0,61" && renderJinja(cosAp.primary, { [`${P}sinsts`]: "0", [AP]: "470" }) === "cos φ —" &&
        renderJinja(cosAp.primary, { [`${P}sinsts`]: "400", [AP]: "470" }) === "cos φ 1,0",
        "v14 (iii) Jinja measured cos φ: 470/770 -> 0,61, S = 0 -> —, P > S -> 1,0 (HA round(2) yields a float; fr comma)");
      // fix round 1: an unavailable / unknown W sensor never renders '0 W' / 'cos φ 0.0'
      assert(renderJinja(s1Ap.cards[2].primary, { [AP]: "470" }) === "470 W" && renderJinja(s1Ap.cards[2].primary, { [AP]: "unavailable" }) === "—" &&
        renderJinja(cosAp.primary, { [`${P}sinsts`]: "770", [AP]: "unknown" }) === "cos φ —" && renderJinja(cosAp.primary, { [`${P}sinsts`]: "unavailable", [AP]: "470" }) === "cos φ —",
        "v14 (iii) Jinja W sensor unavailable / unknown -> — (never a fake 0 W / cos φ 0.0)");
    }
    // auto-detection by friendly_name (no option)
    const fxAuto = withHistory(base, histOk);
    fxAuto.states[AP] = fxAp.states[AP];
    const genAuto = await generateAll(fxAuto);
    assert(genAuto.dash.views[0].strategy.discovery.activePowerEntity === AP, "v14 c: auto-detect by name 'Puissance active estimée'");
    // auto-detection by unique_id in the entity registry
    const fxUid = withHistory(base, histOk);
    fxUid.states["sensor.my_watts"] = { state: "470", attributes: { unit_of_measurement: "W" } };
    fxUid.entity_registry = [...fxUid.entity_registry, { entity_id: "sensor.my_watts", device_id: null, unique_id: "zlinky_one_active_power", platform: "template", disabled_by: null, original_name: "My watts" }];
    const genUid = await generateAll(fxUid);
    assert(genUid.dash.views[0].strategy.discovery.activePowerEntity === "sensor.my_watts", "v14 c: auto-detect by unique_id zlinky_one_active_power");
    assert(genH.dash.views[0].strategy.discovery.activePowerEntity === null, "v14 c: nothing detected on the plain fixture");
    // fix round 1: the ZLinky's OWN entities are never auto-detected — with the common z2m device name
    // "ZLinky One", CCASN is `sensor.zlinky_one_active_power` (30-min average, stale) and must NOT be picked.
    {
      const DEV = "f8afa3980a1b2c3d4e5f60718293a4b5";
      const Z = "sensor.zlinky_one_active_power";
      const fxZ = withHistory(base, histOk);
      fxZ.states[Z] = { state: "346", attributes: { unit_of_measurement: "W", device_class: "power", friendly_name: "ZLinky One Active power" } };
      fxZ.states["sensor.zlinky_one_active_power_ph_b"] = { state: "0", attributes: { unit_of_measurement: "W", friendly_name: "ZLinky One Active power ph b" } };
      fxZ.entity_registry = [...fxZ.entity_registry,
        { entity_id: Z, device_id: DEV, unique_id: "0x00158d0000c0ffee_active_power_zigbee2mqtt", platform: "mqtt", disabled_by: null, original_name: "Active power" },
        { entity_id: "sensor.zlinky_one_active_power_ph_b", device_id: DEV, unique_id: "0x00158d0000c0ffee_active_power_ph_b_zigbee2mqtt", platform: "mqtt", disabled_by: null, original_name: "Active power ph b" }];
      const genZ = await generateAll(fxZ);
      assert(genZ.dash.views[0].strategy.discovery.activePowerEntity === null,
        `v14 c (fix 1): z2m-named sensor.zlinky_one_active_power (own device) is NOT picked as the W sensor (${genZ.dash.views[0].strategy.discovery.activePowerEntity})`);
      // same without any registry (hass.states scan only): entity_id substrings are never matched
      assert(mod.findActivePowerEntity({ states: fxZ.states }, [], {}, { deviceId: DEV, map: {} }) === null,
        "v14 c (fix 1): no entity_id substring match in the hass.states scan");
      // an entity registered to the ZLinky device with the magic unique_id / name is skipped too
      assert(mod.findActivePowerEntity({ states: { "sensor.x": { state: "1", attributes: {} } } },
        [{ entity_id: "sensor.x", device_id: DEV, unique_id: "zlinky_one_active_power", disabled_by: null, original_name: "Puissance active estimée" }], {}, { deviceId: DEV, map: {} }) === null &&
        mod.findActivePowerEntity({ states: { "sensor.x": { state: "1", attributes: {} } } },
        [{ entity_id: "sensor.x", device_id: "other", unique_id: "zlinky_one_active_power", disabled_by: null, original_name: "My watts" }], {}, { deviceId: DEV, map: {} }) === "sensor.x" &&
        mod.findActivePowerEntity({ states: { "sensor.x": { state: "1", attributes: {} } } },
        [{ entity_id: "sensor.x", device_id: null, unique_id: "my_zlinky_one_active_power_v2", disabled_by: null, original_name: "My watts" }], {}, { deviceId: DEV, map: {} }) === null,
        "v14 c (fix 1): own-device entity skipped; exact unique_id match only (no substring)");
    }
    // option pointing to a missing entity -> warning, model watts kept
    const fxMiss = withHistory(base, histOk, { active_power_entity: "sensor.nope" });
    const genMiss = await generateAll(fxMiss);
    commonAssertions("v14-active-power-missing", fxMiss, genMiss);
    assert(genMiss.dash.views[0].strategy.discovery.activePowerEntity === null &&
      collectCards(genMiss.viewConfigs.get("apercu")).some((c) => c.type === "markdown" && /`sensor\.nope` est introuvable/.test(c.content ?? "")) &&
      S1of(genMiss).cards[2].primary.includes("'≈ ' ~"),
      "v14 c: missing active_power_entity -> warning card, watts stay on the model");

    // ── tri: proportional per-phase watts ──
    const tri = JSON.parse(readFileSync(join(fixturesDir, "tri-hchp-synthetic.json"), "utf8"));
    const T = "sensor.linky_tri_";
    const fxTri = withHistory(tri, {}, { non_active_var: 424 });
    const genTri = await generateAll(fxTri);
    commonAssertions("v14-tri", fxTri, genTri);
    const pw = collectCards(genTri.viewConfigs.get("phases")).find((c) => c.type === "markdown" && c.title === "Puissance par phase (≈ W)");
    assert(pw && pw.grid_options.columns === "full" &&
      pw.content.includes(`**Phase 1** : {% set st = states('${T}total_apparent_power') %}{% set si = states('${T}apparent_power') %}{% set ok = is_number(st) and is_number(si) and (st | float(0)) > 0 %}{{ ('≈ ' ~ (((si | float) * (([ (st | float)**2 - 424**2, 0 ] | max) | sqrt) / (st | float)) | round) ~ ' W (' ~ (si | int) ~ ' VA)') if ok else '—' }}`) &&
      pw.content.includes(`**Phase 3** : {% set st = states('${T}total_apparent_power') %}{% set si = states('${T}apparent_power_ph_c') %}`) &&
      pw.content.includes(`**Total** : {% set v = states('${T}total_apparent_power') %}{{ ('≈ ' ~`),
      `v14 tri: per-phase watts = Sᵢ × P̂/S (proportional) (${pw && pw.content.slice(0, 200)})`);
    const phSec = sectionsOf(genTri.viewConfigs.get("phases")).find((s) => s.cards.includes(pw));
    assert(phSec && phSec.cards[0].heading === "Conso live par phase" && isCaption(phSec.cards[phSec.cards.indexOf(pw) + 1]) && phSec.cards[phSec.cards.indexOf(pw) + 1].content.includes("prorata"),
      "v14 tri: per-phase watts card in 'Conso live par phase' + proportional caption");
    if (hasPy) {
      const line = pw.content.split("\n")[0];
      const out = renderJinja(line, { [`${T}total_apparent_power`]: "1500", [`${T}apparent_power`]: "500" });
      // P̂_total = √(1500² − 424²) = 1438.8 ; phase 1 = 500 × 1438.8 / 1500 = 479.6 -> 480
      assert(out === "**Phase 1** : ≈ 480 W (500 VA)", `v14 tri Jinja: 500/1500 VA -> 480 W (${out})`);
      // fix round 1: unavailable phase / total -> '—' on the phase line AND the total line (no fake '≈ 0 W (0 VA)')
      const outUnav = renderJinja(line, { [`${T}total_apparent_power`]: "unavailable", [`${T}apparent_power`]: "500" });
      const outUnk = renderJinja(line, { [`${T}total_apparent_power`]: "1500", [`${T}apparent_power`]: "unknown" });
      const totLine = pw.content.split("\n").find((l) => l.startsWith("**Total**"));
      assert(outUnav === "**Phase 1** : —" && outUnk === "**Phase 1** : —" &&
        renderJinja(totLine, { [`${T}total_apparent_power`]: "unavailable" }) === "**Total** : —" &&
        renderJinja(totLine, { [`${T}total_apparent_power`]: "1500" }) === "**Total** : ≈ 1439 W (1500 VA)",
        `v14 tri Jinja: unavailable / unknown phase or total -> — (${outUnav} | ${outUnk} | ${renderJinja(totLine, { [`${T}total_apparent_power`]: "unavailable" })})`);
      // fix round 1: current-period highlight — an unknown / unavailable source highlights NOTHING (HP was the default before)
      const tblTri = collectCards(genTri.viewConfigs.get("compteur")).find((c) => c.type === "markdown" && /Mes tarifs/.test(c.title ?? ""));
      const cnt = (out) => (out.match(/⚡/g) || []).length;
      const rTri = (v) => renderJinja(tblTri.content, { [`${T}current_price`]: v });
      assert(cnt(rTri("HC..")) === 1 && rTri("HC..").includes("**⚡ Heures Creuses") && cnt(rTri("HP..")) === 1 && rTri("HP..").includes("**⚡ Heures Pleines"),
        `v14 tri Jinja: LTARF HC.. / HP.. highlight HC / HP (${cnt(rTri("HC.."))} ${cnt(rTri("HP.."))})`);
      assert(cnt(rTri("unknown")) === 0 && cnt(rTri("unavailable")) === 0 && cnt(rTri("")) === 0,
        `v14 tri Jinja: LTARF unknown / unavailable / empty -> no ⚡ (fix round 1) (${cnt(rTri("unknown"))} ${cnt(rTri("unavailable"))})`);
      const tblTempo = collectCards(gen424.viewConfigs.get("compteur")).find((c) => c.type === "markdown" && /Mes tarifs/.test(c.title ?? ""));
      const rTempo = (c, hc) => renderJinja(tblTempo.content, { "sensor.rte_tempo_couleur_actuelle": c, "binary_sensor.rte_tempo_heures_creuses": hc });
      assert(cnt(rTempo("Bleu", "on")) === 1 && rTempo("Bleu", "on").includes("**⚡ HC Bleu") && cnt(rTempo("Rouge", "off")) === 1 && rTempo("Rouge", "off").includes("**⚡ HP Rouge"),
        `v14 tempo Jinja: RTE colour + HC flag highlight one row (${rTempo("Bleu", "on").slice(0, 120)})`);
      assert(cnt(rTempo("Bleu", "unavailable")) === 0 && cnt(rTempo("Bleu", "unknown")) === 0 && cnt(rTempo("unknown", "on")) === 0,
        `v14 tempo Jinja: RTE HC flag unavailable / unknown or colour unknown -> no ⚡ (fix round 1) (${cnt(rTempo("Bleu", "unavailable"))})`);
    }
    assert(!collectCards(genTri.viewConfigs.get("apercu")).some((c) => c.icon === "mdi:sine-wave" && /cos φ/.test(c.primary ?? c.content ?? "")) === false ||
      collectCards(genTri.viewConfigs.get("apercu")).some((c) => /cos φ/.test(c.primary ?? c.content ?? "")),
      "v14 tri: cos φ card present with a fixed N");
    const genTriNoN = await generateAll(withHistory(tri, {}));
    assert(!collectCards(genTriNoN.viewConfigs.get("phases")).some((c) => c.title === "Puissance par phase (≈ W)"),
      "v14 tri: without any N (no CCASN on this fixture) no per-phase watts card");

    // ── en run ──
    const fxEn = withHistory(base, histOk, { language: "en" });
    const genEn = await generateAll(fxEn);
    const s1En = S1of({ viewConfigs: new Map([["apercu", genEn.viewConfigs.get("apercu")]]) }) ??
      sectionsOf(genEn.viewConfigs.get("apercu")).find((s) => s.cards[0].heading === "My power");
    assert(s1En && s1En.cards[3].content.includes("non-active power ≈") && s1En.cards[4].secondary.startsWith("Power factor (estimated) · last measured half-hour: 0.") &&
      /\((?:[^()·]+ )?\d\d:\d\d · \d+ W \/ \d+ VA\) · typical over 3 d: 0\.\d\d$/.test(s1En.cards[4].secondary),
      `v14 en: English caption / cos φ secondary with dot decimals and hh:mm (${s1En && s1En.cards[4].secondary})`);
    const realEn = realOf(genEn, "My real power");
    assert(realEn && realEn.cards[1].title === "Real vs apparent power (24 h)" && realEn.cards[3].title === "Power factor (3 d)" && realEn.cards[5].title === "For curves in W" &&
      realEn.cards[5].content.includes('name: "Estimated active power"'),
      "v14 en: Power view real-power section in English");

    // ── i18n completeness ──
    const tEn = mod.makeT("en");
    const keys = ["expl.watts_model", "expl.watts_nohistory", "expl.watts_off", "expl.watts_option", "expl.watts_entity", "expl.gauge_pct",
      "card.power_factor", "cos.estimated", "cos.measured", "cos.secondary", "cos.secondary_none", "expl.cos_phi", "head.real_power",
      "card.real_vs_apparent", "trace.active_est", "trace.active_measured", "expl.real_vs_apparent", "card.power_factor_3d",
      "trace.cos_measured", "trace.cos_model", "expl.cos_graph", "card.watts_sensor", "watts_sensor.name", "watts_sensor.body",
      "watts_sensor.after", "card.phase_watts", "expl.phase_watts", "warn.active_power_entity_missing",
      "expl.real_vs_apparent_entity", "expl.real_vs_apparent_nohistory", "expl.cos_graph_nomodel", "cos.secondary_manual"];
    for (const k of keys) assert(tFr(k) !== k && tEn(k) !== k && tFr(k) !== tEn(k), `v14 i18n: key ${k} missing or identical in fr/en`);
    for (const k of ["expl.watts_model", "expl.watts_option", "expl.real_vs_apparent", "watts_sensor.body"]) {
      assert(tFr(k).includes("{n}") && tEn(k).includes("{n}"), `v14 i18n: ${k} must carry {n}`);
    }
    assert(["{cos}", "{time}", "{p}", "{s}", "{median}"].every((ph) => tFr("cos.secondary").includes(ph) && tEn("cos.secondary").includes(ph)),
      "v14 i18n: cos.secondary placeholders");
    assert(tFr("warn.missing_plotly").includes("facteur de puissance") && tEn("warn.missing_plotly").includes("power factor"),
      "v14 i18n: the Plotly deps warning mentions the cos φ graph");

    // ── README + no version bump (part C) ──
    const readme = readFileSync(join(here, "..", "README.md"), "utf8");
    assert(/\| `non_active_var` \|/.test(readme) && /\| `active_power_entity` \|/.test(readme), "v14 README: options rows for non_active_var / active_power_entity");
    assert(readme.includes("unique_id: zlinky_one_active_power") && readme.includes("| max) | sqrt | round") && /TODO v1\.5/.test(readme),
      "v14 README: template-sensor YAML snippet + TODO v1.5 note");
    assert(/^\d+\.\d+\.\d+/.test(mod.VERSION), "v14: VERSION is a semantic version");
  } catch (err) {
    failures.push(`unhandled error: ${err.stack || err}`);
  }
  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests-v14 (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests-v14 (${checks} assertions)`);
  }
}

/* ── v1.4 PART B: tariffs & costs (F1-F5 / D1-D4) ───────────────────────── */
{
  failures = [];
  checks = 0;
  const P = "sensor.compteur_electrique_";
  const gridFx = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-grid.json"), "utf8"));
  const energyFx = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-energy.json"), "utf8"));
  const inviteFx = JSON.parse(readFileSync(join(fixturesDir, "mono-base-invite.json"), "utf8"));
  const tFr = mod.makeT("fr");
  const tEn = mod.makeT("en");
  const T0 = Date.now(); // #15: block budget — any awaited 4 s pricing deadline would blow it
  const variant = (fx, patch = {}) => {
    const f = structuredClone(fx);
    Object.assign(f, patch);
    if (patch.config) f.config = { ...(fx.config ?? {}), ...patch.config };
    return f;
  };
  const gridSrc = (origin = "fetch", json = GRID, extra = {}) => ({ json, origin, fetched_at: origin === "bundled" ? null : 1, stale: false, ...extra });
  const tempoEnergy = { prices: { tempo: { hc_bleu: 0.2, hp_bleu: 0.3 } }, matched: [`${P}easf01`, `${P}easf02`] };
  const walkPrices = (o, out = []) => {
    for (const v of Object.values(o ?? {})) (v && typeof v === "object") ? walkPrices(v, out) : out.push(v);
    return out;
  };
  try {
    // ── 1. priority: user > energy > grid > bundled > none ──
    const ctxT = { tariff: "tempo", prefKVA: 6, options: {}, pricesValid: false };
    const userPrices = { tempo: { hc_bleu: 0.1, hp_bleu: 0.2 } };
    let r = mod.resolvePrices({ ...ctxT, options: { prices: userPrices }, pricesValid: true }, { energy: tempoEnergy, grid: gridSrc() });
    assert(r.source === "user" && r.prices === userPrices && r.reason === "user" && r.energy_match === true, "v14b #1: user prices win");
    r = mod.resolvePrices(ctxT, { energy: tempoEnergy, grid: gridSrc() });
    assert(r.source === "energy" && r.prices.tempo.hc_bleu === 0.2 && r.grid_meta === null, "v14b #1: energy beats grid");
    r = mod.resolvePrices(ctxT, { energy: null, grid: gridSrc("fetch") });
    assert(r.source === "grid" && r.prices.tempo.hp_rouge === 0.7295 && r.grid_meta.origin === "fetch" && r.grid_meta.kva === "6" &&
      r.grid_meta.supplier_label === "EDF Tarif Bleu" && r.grid_meta.option === "TEMPO" && r.supplier_assumed === true,
      "v14b #1: grid (fetch)");
    r = mod.resolvePrices(ctxT, { energy: null, grid: gridSrc("cache") });
    assert(r.source === "grid" && r.grid_meta.origin === "cache", "v14b #1: cache origin is still source 'grid'");
    r = mod.resolvePrices(ctxT, { energy: null, grid: gridSrc("bundled") });
    assert(r.source === "bundled" && r.grid_meta.origin === "bundled" && r.reason === "grid", "v14b #1: bundled origin -> source 'bundled'");
    r = mod.resolvePrices(ctxT, {});
    assert(r.source === null && r.prices === null && r.reason === "no_grid" && r.energy_match === false, "v14b #1: nothing -> null");
    r = mod.resolvePrices({ ...ctxT, options: { prices: { tempo: { hc_bleu: "x" } } }, pricesValid: false }, { energy: tempoEnergy, grid: gridSrc() });
    assert(r.source === null && r.prices === null && r.reason === "bad_prices", "v14b #1: bad prices -> costs disabled even with energy prefs");

    // ── 2. gating ──
    r = mod.resolvePrices({ tariff: "base", prefKVA: 6, options: {}, pricesValid: false }, { grid: gridSrc() });
    assert(r.reason === "supplier_unknown" && r.prices === null, "v14b #2: BASE + auto -> supplier_unknown");
    assert(mod.gridWanted({}, "base") === false && mod.gridWanted({}, "hchp") === false && mod.gridWanted({}, "tempo") === true,
      "v14b #2: gridWanted auto: only TEMPO");
    r = mod.resolvePrices({ tariff: "hchp", prefKVA: 6, options: { supplier: "edf_trv" }, pricesValid: false }, { grid: gridSrc() });
    assert(r.source === "grid" && r.prices.hc === 0.1589 && r.prices.hp === 0.2142 && r.prices.subscription_monthly === 15.86 &&
      r.supplier_assumed === false, "v14b #2: HCHP + edf_trv -> grid hc/hp");
    r = mod.resolvePrices({ tariff: "tempo", prefKVA: 6, options: { supplier: "other" }, pricesValid: false }, { grid: gridSrc() });
    assert(r.reason === "supplier_other" && r.prices === null && mod.gridWanted({ supplier: "other" }, "tempo") === false,
      "v14b #2: supplier other -> never the grid");
    r = mod.resolvePrices({ tariff: "hchp+", prefKVA: 6, options: { supplier: "edf_trv" }, pricesValid: false }, { grid: gridSrc() });
    assert(r.reason === "no_grid_option" && mod.gridWanted({ supplier: "edf_trv" }, "hchp+") === false, "v14b #2: hchp+ has no public grid");
    r = mod.resolvePrices({ tariff: "tempo", prefKVA: 6, options: { tariff_source: "off" }, pricesValid: false }, { grid: gridSrc() });
    assert(r.reason === "off" && mod.gridWanted({ tariff_source: "off" }, "tempo") === false, "v14b #2: tariff_source off");
    r = mod.resolvePrices({ tariff: "tempo", prefKVA: 6, options: { supplier: "bogus", tariff_source: "bogus" }, pricesValid: false }, { grid: gridSrc() });
    assert(r.source === "grid" && r.supplier_assumed === true, "v14b #2: invalid supplier/tariff_source fall back to auto");

    // ── 3. PREF ──
    let gp = mod.gridPrices(GRID, "TEMPO", 6);
    assert(gp.prices.subscription_monthly === 15.8 && gp.kva === "6" && gp.prices.tempo.hc_bleu === 0.1356, "v14b #3: TEMPO 6 kVA");
    gp = mod.gridPrices(GRID, "TEMPO", NaN);
    assert(gp && Object.keys(gp.prices.tempo).length === 6 && gp.prices.subscription_monthly === undefined && gp.kva === null,
      "v14b #3: TEMPO without PREF -> kWh only");
    assert(mod.gridPrices(GRID, "BASE", NaN) === null, "v14b #3: BASE without PREF -> null (kWh differs by kVA)");
    gp = mod.gridPrices(GRID, "HCHP", NaN);
    assert(gp && gp.prices.hc === 0.1589 && gp.prices.hp === 0.2142 && gp.prices.subscription_monthly === undefined, "v14b #3: HCHP without PREF");
    gp = mod.gridPrices(GRID, "TEMPO", 3);
    assert(gp && gp.kva === null && gp.prices.subscription_monthly === undefined && gp.prices.tempo.hp_rouge === 0.7295, "v14b #3: TEMPO 3 kVA has no row");
    assert(mod.gridPrices(GRID, "BASE", 6).prices.base === 0.2001 && mod.gridPrices(GRID, "BASE", 6).prices.subscription_monthly === 15.86, "v14b #3: BASE 6");
    assert(mod.gridPrices(GRID, "NOPE", 6) === null && mod.gridPrices(null, "TEMPO", 6) === null, "v14b #3: unknown option / no grid");

    // ── 4. energy prefs ──
    const map = { current_tier1_summ_delivered: `${P}easf01`, current_tier2_summ_delivered: `${P}easf02`, current_tier3_summ_delivered: `${P}easf03`,
      current_tier4_summ_delivered: `${P}easf04`, current_tier5_summ_delivered: `${P}easf05`, current_tier6_summ_delivered: `${P}easf06`,
      current_summ_delivered: `${P}east` };
    let ep = mod.energyPricesFromPrefs(energyFx.energy_prefs, map, "tempo");
    assert(ep.matched.length === 6 && Object.keys(ep.prices.tempo).length === 6 && ep.prices.tempo.hc_bleu === 0.1356 && ep.prices.tempo.hp_rouge === 0.7295,
      "v14b #4: live prefs (legacy flow_from) -> 6 tempo prices");
    ep = mod.energyPricesFromPrefs({ energy_sources: [{ type: "grid", stat_energy_from: `${P}easf01`, number_energy_price: 0.2, stat_energy_to: null }] }, map, "tempo");
    assert(ep.prices.tempo.hc_bleu === 0.2 && ep.matched.length === 1, "v14b #4: unified grid source (newer format, no flow_from)");
    ep = mod.energyPricesFromPrefs({ energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: `${P}easf01`, entity_energy_price: "input_number.p" }] }] },
      map, "tempo", { "input_number.p": { state: "0.25" } });
    assert(ep.prices.tempo.hc_bleu === 0.25, "v14b #4: entity_energy_price resolved from states");
    ep = mod.energyPricesFromPrefs({ energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: `${P}easf01`, stat_cost: "sensor.cost" }] }] }, map, "tempo");
    assert(ep.prices === null && ep.matched.length === 1, "v14b #4: stat_cost only -> matched but no price");
    ep = mod.energyPricesFromPrefs({ energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: "sensor.other_meter", number_energy_price: 0.2 }] }] }, map, "tempo");
    assert(ep.prices === null && ep.matched.length === 0, "v14b #4: foreign entity -> no match");
    ep = mod.energyPricesFromPrefs({ energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: `${P}east`, number_energy_price: 0.21 }] }] }, map, "base");
    assert(ep.prices.base === 0.21 && ep.matched[0] === `${P}east`, "v14b #4: BASE + EAST flow");
    ep = mod.energyPricesFromPrefs({ energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: `${P}easf01`, number_energy_price: 0.15 },
      { stat_energy_from: `${P}easf02`, number_energy_price: 0.25 }] }] }, map, "hchp");
    assert(ep.prices.hc === 0.15 && ep.prices.hp === 0.25, "v14b #4: HCHP tiers");
    assert(mod.energyPricesFromPrefs(null, map, "tempo").prices === null && mod.energyPricesFromPrefs({ energy_sources: "x" }, map, "tempo").matched.length === 0,
      "v14b #4: garbage prefs never throw");

    // ── 5. loader (I/O injected, short deadline) ──
    const hassG = makeHass(gridFx);
    const disc = await mod.discover(hassG, {});
    assert(disc.found && disc.tariff === "tempo" && disc.prefVA === 6000, "v14b #5: discovery for the loader tests");
    const load = (opts, io, fx = gridFx) => mod.loadPricing(makeHass(fx), disc, opts, { timeoutMs: 30, now: Date.now, bundled: GRID, ...io });
    {
      // v2.0: the comparator's rates ride along, from the grid at hand — never a download of their own
      let calls = 0;
      const spy = async () => { calls++; throw new Error("no network"); };
      const withUser = await load({ prices: { tempo: { hc_bleu: 0.1, hp_bleu: 0.2, hc_blanc: 0.1, hp_blanc: 0.2, hc_rouge: 0.1, hp_rouge: 0.9 } } }, { fetch: spy, storage: null });
      assert(calls === 0 && withUser.source === "user" && withUser.compare && withUser.compare.options.base && withUser.compare.options.tempo && withUser.compare.applicable_from === GRID.applicable_from,
        `v20 loadPricing: user prices -> no fetch, compare rates from the bundled grid (${JSON.stringify(withUser.compare && Object.keys(withUser.compare.options))}, calls ${calls})`);
      const off = await load({ tariff_source: "off" }, { fetch: spy, storage: null });
      assert(off.compare === undefined, "v20 loadPricing: tariff_source off -> no compare rates");
    }
    const st = makeStorage("memory");
    let f = makeFetch("ok");
    let pr = await load({}, { fetch: f, storage: st });
    const rec = JSON.parse(st.getItem(mod.TARIFF_CACHE_KEY));
    assert(pr.source === "grid" && pr.grid_meta.origin === "fetch" && f.calls.length === 1 && f.calls[0].url === mod.DEFAULT_TARIFF_URL &&
      rec.url === mod.DEFAULT_TARIFF_URL && rec.json.applicable_from === GRID.applicable_from && Number.isFinite(rec.fetched_at),
      "v14b #5: fetch ok -> grid + cache record");
    f = makeFetch("throw");
    pr = await load({}, { fetch: f, storage: st });
    assert(pr.source === "grid" && pr.grid_meta.origin === "cache" && f.calls.length === 0, "v14b #5: fresh cache -> no fetch, origin cache");
    for (const mode of ["404", "invalid_json", "bad_schema", "throw"]) {
      pr = await load({}, { fetch: makeFetch(mode), storage: makeStorage("memory") });
      assert(pr.source === "bundled" && pr.grid_meta.origin === "bundled" && pr.prices.tempo.hc_bleu === 0.1356, `v14b #5: fetch ${mode} -> bundled`);
    }
    let t1 = Date.now();
    pr = await load({}, { fetch: makeFetch("timeout"), storage: makeStorage("memory") });
    assert(pr.source === "bundled" && Date.now() - t1 < 500, "v14b #5: fetch timeout -> bundled within the deadline");
    t1 = Date.now();
    pr = await load({}, { fetch: makeFetch("ok"), storage: makeStorage("memory") }, variant(gridFx, { energy_prefs: "timeout" }));
    assert(pr.source === "grid" && pr.energy_match === false && Date.now() - t1 < 500, "v14b #5: energy/get_prefs timeout -> grid, no energy match");
    pr = await load({}, { fetch: makeFetch("ok"), storage: makeStorage("throw") });
    assert(pr.source === "grid", "v14b #5: storage throwing -> still grid");
    pr = await load({}, { fetch: makeFetch("ok"), storage: null });
    assert(pr.source === "grid", "v14b #5: no storage -> still grid");
    f = makeFetch("ok");
    pr = await load({ tariff_source: "bundled" }, { fetch: f, storage: makeStorage("memory") });
    assert(pr.source === "bundled" && f.calls.length === 0, "v14b #5: tariff_source bundled -> no fetch");
    f = makeFetch("ok");
    const st2 = makeStorage("memory");
    st2.setItem(mod.TARIFF_CACHE_KEY, JSON.stringify({ fetched_at: Date.now(), url: mod.DEFAULT_TARIFF_URL, json: GRID }));
    pr = await load({ tariff_url: "https://example.org/g.json" }, { fetch: f, storage: st2 });
    assert(f.calls.length === 1 && f.calls[0].url === "https://example.org/g.json" && pr.grid_meta.origin === "fetch" &&
      JSON.parse(st2.getItem(mod.TARIFF_CACHE_KEY)).url === "https://example.org/g.json",
      "v14b #5: tariff_url override -> fetched, cache under another url ignored then replaced");
    f = makeFetch("ok");
    const st3 = makeStorage("memory");
    st3.setItem(mod.TARIFF_CACHE_KEY, JSON.stringify({ fetched_at: Date.now() - 25 * 3600e3, url: mod.DEFAULT_TARIFF_URL, json: GRID }));
    pr = await load({}, { fetch: f, storage: st3 });
    assert(f.calls.length === 1 && pr.grid_meta.origin === "fetch", "v14b #5: cache older than 24 h -> refetch");
    const todayIso = new Date().toISOString().slice(0, 10);
    const newer = { ...GRID, applicable_from: todayIso };
    const st4 = makeStorage("memory");
    st4.setItem(mod.TARIFF_CACHE_KEY, JSON.stringify({ fetched_at: Date.now() - 48 * 3600e3, url: mod.DEFAULT_TARIFF_URL, json: newer }));
    pr = await load({}, { fetch: makeFetch("throw"), storage: st4 });
    assert(pr.source === "grid" && pr.grid_meta.origin === "cache" && pr.grid_meta.stale === true && pr.grid_meta.applicable_from === todayIso,
      "v14b #5: stale cache newer than the bundled copy wins on fetch failure");
    // v2.0 (audit D12): a grid dated in the future is not in force yet
    const stFut = makeStorage("memory");
    stFut.setItem(mod.TARIFF_CACHE_KEY, JSON.stringify({ fetched_at: Date.now() - 48 * 3600e3, url: mod.DEFAULT_TARIFF_URL, json: { ...GRID, applicable_from: "2099-02-01" } }));
    pr = await load({}, { fetch: makeFetch("throw"), storage: stFut });
    assert(pr.grid_meta.applicable_from !== "2099-02-01", "v20: a cached grid dated in the future does not beat the one in force");
    const older = { ...GRID, applicable_from: "2020-01-01" };
    const st5 = makeStorage("memory");
    st5.setItem(mod.TARIFF_CACHE_KEY, JSON.stringify({ fetched_at: Date.now() - 48 * 3600e3, url: mod.DEFAULT_TARIFF_URL, json: older }));
    pr = await load({}, { fetch: makeFetch("throw"), storage: st5 });
    assert(pr.source === "bundled" && pr.grid_meta.applicable_from === GRID.applicable_from, "v14b #5: stale older cache loses to the bundled copy");
    pr = await load({ prices: { tempo: { hc_bleu: 0.1 } } }, { fetch: (f = makeFetch("ok")), storage: makeStorage("memory") });
    assert(pr.source === "user" && f.calls.length === 0, "v14b #5: user prices -> no fetch at all");
    // fix round 1: malformed / empty / mismatched user prices never fetch the grid either (they win the resolution anyway)
    pr = await load({ prices: { tempo: { hc_bleu: "x" } } }, { fetch: (f = makeFetch("ok")), storage: makeStorage("memory") });
    assert(pr.source === null && pr.reason === "bad_prices" && f.calls.length === 0, "v14b #5: BAD user prices -> no fetch, bad_prices (fix round 1)");
    pr = await load({ prices: {} }, { fetch: (f = makeFetch("ok")), storage: makeStorage("memory") });
    assert(pr.source === null && pr.reason === "bad_prices" && f.calls.length === 0, `v14b #5: prices: {} -> bad_prices, no fetch (fix round 1) (${pr.reason})`);
    pr = await load({ prices: { subscription_monthly: 12 } }, { fetch: (f = makeFetch("ok")), storage: makeStorage("memory") });
    assert(pr.source === null && pr.reason === "bad_prices", "v14b #5: subscription-only prices -> bad_prices (fix round 1)");
    pr = await load({ prices: { hc: 0.2, hp: 0.27 } }, { fetch: (f = makeFetch("ok")), storage: makeStorage("memory") });
    assert(pr.source === null && pr.prices === null && pr.reason === "prices_mismatch" && f.calls.length === 0,
      `v14b #5: hc/hp prices on a TEMPO meter -> prices_mismatch, no grid fetch (fix round 1) (${pr.reason})`);
    {
      const w = mod.validateOptions({ prices: {} }, tFr).warnings;
      assert(w.length === 1 && w[0].includes("`prices`") && w[0].includes("aucun prix"), `v14b #5: validateOptions warns on prices: {} (${w})`);
      assert(mod.validateOptions({ prices: { base: 0.2 } }, tFr).warnings.length === 0 && mod.validateOptions({ prices: { tempo: { hc_bleu: 0.1 } } }, tFr).warnings.length === 0,
        "v14b #5: validateOptions still accepts a real price list");
      assert(mod.pricesCoverTariff({ hc: 0.2, hp: 0.27 }, "hchp") && !mod.pricesCoverTariff({ hc: 0.2, hp: 0.27 }, "tempo") &&
        mod.pricesCoverTariff({ base: 0.2 }, "base") && !mod.pricesCoverTariff({ base: 0.2 }, "hchp") && mod.pricesCoverTariff({ base: 0.2 }, "unknown") &&
        !mod.pricesCoverTariff({ base: 0 }, "base") && !mod.pricesCoverTariff(null, "base"), "v14b #5: pricesCoverTariff matrix");
    }
    {
      // mismatched prices: overview gets the tariff-mismatch WARNING (not silence), no cost cards
      const gm = await generateAll(variant(gridFx, { config: { prices: { hc: 0.2, hp: 0.27 } } }));
      const ovM = collectCards(gm.viewConfigs.get("apercu"));
      const warnM = ovM.find((c) => c.type === "markdown" && c.title === tFr("warn.title") && c.content.includes("ne correspondent pas au tarif détecté (`tempo`)"));
      assert(warnM, "v14b #5: mismatched prices -> overview warning card (fix round 1)");
      assert(!ovM.some((c) => c.type === "custom:mushroom-template-card" && c.icon === "mdi:file-sign"), "v14b #5: mismatched prices -> no subscription card");
      assert(!collectCards(gm.viewConfigs.get("energie")).some((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "7d"),
        "v14b #5: mismatched prices -> no daily cost card");
    }
    {
      // reason grid_no_prices (PREF unknown on a per-kVA grid) -> invitation « invite.no_pref » (was silent)
      // BASE kWh differs per kVA in the grid (3-6 vs 9+), so PREF unknown + supplier edf_trv -> grid_no_prices
      const fxNoPref = variant(inviteFx, { config: { supplier: "edf_trv" } });
      for (const k of Object.keys(fxNoPref.states)) if (k.endsWith("_pref")) fxNoPref.states[k] = { ...fxNoPref.states[k], state: "unknown" };
      const gnp = await generateAll(fxNoPref);
      const prNp = gnp.dash.views[0].strategy.discovery.pricing;
      assert(prNp.source === null && prNp.reason === "grid_no_prices", `v14b #5: BASE + edf_trv + PREF unknown -> grid_no_prices (${prNp.reason})`);
      const invNp = collectCards(gnp.viewConfigs.get("apercu")).find((c) => c.type === "markdown" && c.title === tEn("invite.title"));
      assert(invNp && invNp.content === tEn("invite.no_pref") && invNp.content.includes("PREF"), `v14b #5: grid_no_prices -> invite.no_pref card (fix round 1) (${invNp && invNp.content.slice(0, 60)})`);
      const gOff = await generateAll(variant(inviteFx, { config: { tariff_source: "off" } }));
      const prOff = gOff.dash.views[0].strategy.discovery.pricing;
      const invOff = collectCards(gOff.viewConfigs.get("apercu")).find((c) => c.type === "markdown" && c.title === tEn("invite.title"));
      assert(prOff.reason === "off" && invOff && invOff.content === tEn("invite.generic"), `v14b #5: tariff_source off -> generic invitation (fix round 1) (${prOff.reason})`);
    }
    {
      // native Energy cards with NON-energy prices carry a caption saying the € come from HA's own prices
      const gu = await generateAll(variant(energyFx, { config: { prices: { tempo: { hc_bleu: 0.1, hp_bleu: 0.2 } } } }));
      const costU = sectionsOf(gu.viewConfigs.get("energie")).find((s) => s.cards[0].heading === "Mes coûts");
      const iT = costU.cards.findIndex((c) => c.type === "energy-sources-table");
      assert(iT > 0 && isCaption(costU.cards[iT + 1]) && costU.cards[iT + 1].content.includes("tableau de bord Énergie de Home Assistant"),
        "v14b #5: user prices + energy match -> native table caption (fix round 1)");
      const ge = await generateAll(energyFx);
      const costE = sectionsOf(ge.viewConfigs.get("energie")).find((s) => s.cards[0].heading === "Mes coûts");
      const iE = costE.cards.findIndex((c) => c.type === "energy-sources-table");
      assert(iE > 0 && !(isCaption(costE.cards[iE + 1]) && costE.cards[iE + 1].content.includes("de Home Assistant")), "v14b #5: energy source -> no such caption");
    }
    pr = await load({}, { fetch: null, storage: makeStorage("memory") });
    assert(pr.source === "bundled", "v14b #5: no fetch available (old browser) -> bundled");
    pr = await load({}, { fetch: makeFetch("ok"), storage: makeStorage("memory") }, energyFx);
    assert(pr.source === "energy" && pr.energy_match === true && pr.prices.tempo.hc_bleu === 0.1356, "v14b #5: energy prefs beat the grid in the loader");
    const hassThrow = makeHass(gridFx);
    hassThrow.callWS = () => { throw new Error("sync throw"); };
    pr = await mod.loadPricing(hassThrow, disc, {}, { timeoutMs: 30, fetch: makeFetch("ok"), storage: makeStorage("memory"), now: Date.now, bundled: GRID });
    assert(pr.source === "grid", "v14b #5: synchronous callWS throw is contained");

    // ── 6. validation + sync script ──
    assert(mod.validateGrid(GRID) === true && mod.validateGrid(GRID_LIVE) === true && mod.validateGrid(mod.BUNDLED_TARIFFS["fr-edf-tarif-bleu"]) === true,
      "v14b #6: valid grids (frozen test copy, live file, bundled block)");
    assert(GRID.schema === 1 && GRID.options.TEMPO.by_kva["6"].subscription_eur_month === 15.8 && GRID.options.TEMPO.by_kva["6"].kwh_eur.HC_BLEU === 0.1356 &&
      GRID.options.BASE.by_kva["6"].kwh_eur.BASE === 0.2001 && GRID.options.HCHP.by_kva["6"].kwh_eur.HP === 0.2142 && GRID.applicable_from === "2026-08-01",
      "v14b #6: the frozen grid carries the values the price assertions expect (do not regenerate it from the live file)");
    const bad = (mut) => { const g = structuredClone(GRID); mut(g); return mod.validateGrid(g); };
    assert(bad((g) => { g.schema = 2; }) === false, "v14b #6: schema 2 rejected");
    assert(bad((g) => { delete g.options.TEMPO.by_kva; }) === false, "v14b #6: missing by_kva rejected");
    assert(bad((g) => { g.options.TEMPO.by_kva["6"].subscription_eur_month = 0; }) === false, "v14b #6: subscription 0 rejected");
    assert(bad((g) => { g.options.TEMPO.by_kva["6"].kwh_eur.HC_BLEU = -1; }) === false, "v14b #6: negative kWh rejected");
    assert(bad((g) => { g.applicable_from = "yesterday"; }) === false, "v14b #6: bad applicable_from rejected");
    assert(bad((g) => { g.source_url = "javascript:alert(1)"; }) === false, "v14b #6: non-http source_url rejected");
    assert(mod.validateGrid(null) === false && mod.validateGrid("x") === false && mod.validateGrid({ schema: 1 }) === false, "v14b #6: garbage rejected");
    const w = (o) => mod.validateOptions(o, tFr).warnings;
    assert(w({ supplier: "edf" }).some((x) => x.includes("`supplier`")), "v14b #6: supplier warned");
    assert(w({ tariff_source: "x" }).some((x) => x.includes("`tariff_source`")), "v14b #6: tariff_source warned");
    assert(w({ tariff_url: "ftp://x" }).some((x) => x.includes("`tariff_url`")), "v14b #6: tariff_url warned");
    assert(w({ supplier: "edf_trv", tariff_source: "bundled", tariff_url: mod.DEFAULT_TARIFF_URL }).length === 0, "v14b #6: valid tariff options -> no warning");
    const sync = spawnSync(PYTHON, [join(here, "..", "scripts", "sync_bundled_tariffs.py"), "--check"], { encoding: "utf8" });
    assert(sync.status === 0, `v14b #6: sync_bundled_tariffs.py --check must be green (${sync.stdout}${sync.stderr})`);
    assert(mod.BUNDLED_TARIFFS["fr-edf-tarif-bleu"].applicable_from === GRID_LIVE.applicable_from &&
      JSON.stringify(mod.BUNDLED_TARIFFS["fr-edf-tarif-bleu"]) === JSON.stringify(GRID_LIVE), "v14b #6: BUNDLED_TARIFFS deep-equals tariffs/fr-edf-tarif-bleu.json");
    // the default io (no override) still falls back on the LIVE bundled block
    {
      const prLive = await mod.loadPricing(makeHass(gridFx), disc, { tariff_source: "bundled" }, { timeoutMs: 30, now: Date.now, fetch: null, storage: null });
      assert(prLive.source === "bundled" && prLive.grid_meta.applicable_from === GRID_LIVE.applicable_from, "v14b #6: default io.bundled = live BUNDLED_GRID");
    }
    const dist = readFileSync(join(here, "..", "dist", "zlinky-dashboard.js"), "utf8");
    assert(dist.split("/* @tariffs-start */").length === 2 && dist.split("/* @tariffs-end */").length === 2, "v14b #6: exactly one marker pair");

    // ── 9b. mono-base-invite with supplier confirmed / other ──
    let g = await generateAll(variant(inviteFx, { config: { supplier: "edf_trv" } }));
    let pz = g.dash.views[0].strategy.discovery.pricing;
    assert(pz.source === "grid" && pz.prices.base === 0.2001 && pz.prices.subscription_monthly === 15.86 && pz.supplier_assumed === false,
      "v14b #9: BASE + edf_trv -> grid 6 kVA");
    let sub = collectCards(g.viewConfigs.get("apercu")).find((c) => c.type === "custom:mushroom-template-card" && c.icon === "mdi:file-sign");
    assert(sub && sub.primary === "EDF Tarif Bleu · Base option · 6 kVA" && sub.badge_icon === undefined &&
      sub.secondary.includes("15.86 €/month incl. VAT · 190.32 €/year") && sub.secondary.includes("0.2001 €/kWh"),
      `v14b #9: BASE subscription card (en) ${sub && sub.secondary}`);
    assert(headings(g.viewConfigs.get("energie")).join("|") === "Day by day|Month by month|My costs", "v14b #9: costs section appears once priced");
    assert(!collectCards(g.viewConfigs.get("apercu")).some((c) => c.type === "markdown" && c.title === "💡 Your prices"), "v14b #9: no invitation once priced");
    g = await generateAll(variant(inviteFx, { config: { supplier: "other" } }));
    pz = g.dash.views[0].strategy.discovery.pricing;
    const inv = collectCards(g.viewConfigs.get("apercu")).find((c) => c.type === "markdown" && c.title === "💡 Your prices");
    assert(pz.reason === "supplier_other" && inv && !/supplier: edf_trv/.test(inv.content) && /prices/.test(inv.content), "v14b #9: supplier other -> generic invitation");

    // ── 10. PREF absent ──
    const noPref = variant(gridFx);
    delete noPref.states[`${P}pref`];
    noPref.entity_registry = noPref.entity_registry.filter((e) => e.entity_id !== `${P}pref`);
    g = await generateAll(noPref);
    pz = g.dash.views[0].strategy.discovery.pricing;
    assert(pz.source === "grid" && pz.prices.subscription_monthly === undefined && pz.grid_meta.kva === null, "v14b #10: no PREF -> kWh prices only");
    sub = collectCards(g.viewConfigs.get("apercu")).find((c) => c.type === "custom:mushroom-template-card" && c.icon === "mdi:file-sign");
    assert(sub && sub.primary === "EDF Tarif Bleu · Option Tempo" && !sub.secondary.includes("€/mois") && sub.secondary.includes("0,1356 €/kWh"),
      `v14b #10: subscription card without kVA/subscription (${sub && sub.primary})`);
    const tbl = collectCards(g.viewConfigs.get("compteur")).find((c) => c.type === "markdown" && /Mes tarifs/.test(c.title ?? ""));
    assert(tbl && !tbl.content.includes("Abonnement"), "v14b #10: no Abonnement line in the details table");
    const mc = collectCards(g.viewConfigs.get("energie")).find((c) => c.type === "custom:plotly-graph" && c.hours_to_show === "13M" && /Coût/.test(c.title));
    assert(mc && !/\+ 15\.8/.test(mc.entities[6].filters[1].map_y_numbers), "v14b #10: monthly cost without subscription term");

    // ── 11. never 0 € ──
    for (const name of order) {
      const fx = JSON.parse(readFileSync(join(fixturesDir, `${name}.json`), "utf8"));
      const gg = await generateAll(fx);
      const s = JSON.stringify([...gg.viewConfigs.values()]);
      assert(!/(^|[^\d.,])0(?:[.,]00?)? €/.test(s), `v14b #11: ${name} renders a 0 € somewhere`);
      assert(!/"multiply":0[,}]/.test(s), `v14b #11: ${name} has a multiply: 0 filter`);
      const pp = gg.dash.views[0]?.strategy?.discovery?.pricing; // no-zlinky has no strategy views
      if (pp && pp.prices) assert(walkPrices(pp.prices).every((v) => Number.isFinite(v) && v > 0), `v14b #11: ${name} resolved a price <= 0`);
    }
    for (const src of [{ energy: tempoEnergy }, { grid: gridSrc() }, { grid: gridSrc("bundled") }]) {
      assert(walkPrices(mod.resolvePrices(ctxT, src).prices).every((v) => v > 0), "v14b #11: resolvePrices never yields <= 0");
    }

    // ── 12. invariants: nodeps run of mono-tempo-grid ──
    g = await generateAll(variant(gridFx, { deps: {} }));
    const all12 = [...g.viewConfigs.values()].flatMap((v) => collectCards(v));
    assert(!all12.some((c) => typeof c.type === "string" && c.type.startsWith("custom:")), "v14b #12: nodeps -> zero custom: card");
    assert(!JSON.stringify([...g.viewConfigs.values()]).includes("card_mod"), "v14b #12: nodeps -> no card_mod");
    const subMd = collectCards(g.viewConfigs.get("apercu")).find((c) => c.type === "markdown" && c.title === "💶 Mon abonnement");
    assert(subMd && subMd.content.includes("EDF Tarif Bleu · Option Tempo · 6 kVA") && subMd.content.includes(`[source EDF](${GRID.source_url})`) &&
      subMd.content.includes("15,80 € TTC/mois"), `v14b #12: markdown subscription fallback (${subMd && subMd.content.slice(0, 120)})`);
    const chipsMd = collectCards(g.viewConfigs.get("energie")).find((c) => c.type === "markdown" && c.title === "💶 Prix du kWh");
    assert(chipsMd && chipsMd.content.includes("HC Bleu 0,1356 €") && chipsMd.content.includes(" · "), "v14b #12: markdown price chips fallback");
    assert(!collectCards(g.viewConfigs.get("energie")).some((c) => /Coût/.test(c.title ?? "")) &&
      collectCards(g.viewConfigs.get("energie")).some((c) => c.type === "markdown" && /plotly/i.test(c.content ?? "")),
      "v14b #12: nodeps -> cost graphs replaced by the plotly hint");
    const tri = await generateAll(variant(JSON.parse(readFileSync(join(fixturesDir, "tri-hchp-synthetic.json"), "utf8")),
      { deps: { "mini-graph-card": true, "plotly-graph": true, "mushroom-template-card": true } }));
    const triChips = collectCards(tri.viewConfigs.get("apercu")).filter((c) => c.type === "custom:mushroom-chips-card");
    assert(triChips.length === 1 && triChips[0].chips.length === 7, "v14b #12: tri overview STGE chips untouched (7)");

    // ── 13. fr/en ──
    const keys13 = ["card.subscription", "card.kwh_prices", "card.energy_table", "card.daily_cost", "sub.option_base", "sub.option_hchp",
      "sub.option_hchp+", "sub.option_tempo", "sub.option_unknown", "sub.title_energy", "sub.title_user", "sub.monthly", "sub.monthly_plain",
      "sub.now", "sub.per_kwh", "sub.src_grid", "sub.src_bundled", "sub.src_energy", "sub.src_user", "sub.assumed", "expl.subscription_grid",
      "expl.subscription_energy", "expl.subscription_user", "expl.daily_cost", "expl.cost_source", "src.grid", "src.bundled", "src.energy",
      "src.user", "invite.trv", "invite.generic", "invite.title", "price.src_grid", "price.src_bundled", "price.src_energy", "price.src_user",
      "price.supplier_unknown", "head.cost"];
    for (const k of keys13) {
      assert(tFr(k) !== k && tEn(k) !== k && (k === "sub.per_kwh" || tFr(k) !== tEn(k)), `v14b #13: i18n key ${k} missing or identical in fr/en`);
    }
    assert(tFr("head.cost") === "Mes coûts" && tEn("head.cost") === "My costs", "v14b #13: head.cost renamed");
    g = await generateAll(variant(gridFx, { config: { language: "en" } }));
    sub = collectCards(g.viewConfigs.get("apercu")).find((c) => c.type === "custom:mushroom-template-card" && c.icon === "mdi:file-sign");
    assert(sub && sub.primary === "EDF Tarif Bleu · Tempo option · 6 kVA" && sub.secondary.includes("15.80 €/month incl. VAT · 189.60 €/year") &&
      sub.secondary.includes("EDF grid of 2026-08-01") && sub.secondary.includes("right now:"), `v14b #13: en subscription card (${sub && sub.secondary.slice(0, 80)})`);
    assert(headings(g.viewConfigs.get("energie")).join("|") === "Day by day|Month by month|My costs", "v14b #13: en energy headings");
    const enChips = collectCards(g.viewConfigs.get("energie")).find((c) => c.type === "custom:mushroom-chips-card");
    assert(enChips && enChips.chips[0].content.includes("0.1356 €"), "v14b #13: en chips use a dot decimal");

    // ── 14. serialization ──
    g = await generateAll(gridFx);
    const pzs = g.dash.views[0].strategy.discovery.pricing;
    const ser = JSON.stringify(pzs);
    assert(ser.length < 2000 && JSON.stringify(JSON.parse(ser)) === ser && !ser.includes("by_kva"), `v14b #14: pricing serializes small (${ser.length} chars) without the grid`);
    for (const v of g.dash.views) {
      if (v.strategy) assert(JSON.stringify(v.strategy.discovery.pricing) === ser, `v14b #14: view ${v.path} carries the same pricing`);
    }

    // ── 15. no pending timers / total runtime ──
    // Deviation from the plan (whole run < 5 s): the full harness already takes ~4.5 s locally
    // (part-A Jinja renders spawn python), so a whole-run budget would flake on CI. The block
    // runs ~30 loadPricing / generateAll calls: one leaked 4 s deadline would exceed 3 s.
    assert(Date.now() - T0 < 3000, `v14b #15: block took ${Date.now() - T0} ms (> 3 s: a pending pricing timer?)`);

    // ── README / CHANGELOG / CI / no version bump ──
    const readme = readFileSync(join(here, "..", "README.md"), "utf8");
    for (const s of ["## 💶 Tarifs & coûts", "### Tariffs & costs", "| `supplier` |", "| `tariff_source` |", "| `tariff_url` |",
      "sync_bundled_tariffs.py", "Mon abonnement & mes coûts"]) {
      assert(readme.includes(s), `v14b README: missing "${s}"`);
    }
    const changelog = readFileSync(join(here, "..", "CHANGELOG.md"), "utf8");
    assert(/^## \[1\.4\.0\] — 2026-09-02/m.test(changelog) && changelog.includes("resolvePrices") && changelog.includes("sync_bundled_tariffs.py"),
      "v14b CHANGELOG: dated 1.4.0 entry");
    assert(/^\[1\.4\.0\]: https:\/\/github\.com\/altzone\/zlinky-one\/releases\/tag\/v1\.4\.0$/m.test(changelog), "v14b CHANGELOG: 1.4.0 release link");
    for (const h of ["### Ajouté", "### Modifié", "### Corrigé"]) {
      const block = changelog.slice(changelog.indexOf("## [1.4.0]"), changelog.indexOf("## [1.3.0]"));
      assert(block.includes(h), `v14b CHANGELOG: 1.4.0 entry has a ${h} section`);
    }
    const wf = (n) => readFileSync(join(here, "..", ".github", "workflows", n), "utf8");
    assert(wf("checks.yml").includes("sync_bundled_tariffs.py --check") && wf("release.yml").includes("sync_bundled_tariffs.py --check"),
      "v14b CI: --check step in checks.yml and release.yml");
    const upd = wf("tariffs.yml");
    assert(upd.includes("sync_bundled_tariffs.py") && upd.includes("node --check") && upd.includes("git add tariffs/ dist/zlinky-dashboard.js") &&
      upd.includes("setup-node"), "v14b CI: tariffs.yml resyncs + syntax-checks the bundle");
    const pkg14 = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));
    assert(mod.VERSION === pkg14.version && changelog.includes(`## [${mod.VERSION}]`), "v14b: VERSION, package.json and the CHANGELOG heading must agree");
    // README (fr + en) documents every public option of KNOWN_OPTIONS, and only those.
    const documented = new Set([...readme.matchAll(/^\| `([a-z_]+)(?:\.[a-z_]+)?` /gm)].map((m) => m[1]));
    const internal = new Set(["type", "discovery", "deps", "options"]);
    const publicOptions = [...mod.KNOWN_OPTIONS].filter((k) => !internal.has(k));
    for (const k of publicOptions) assert(documented.has(k), `v14b README: option \`${k}\` has no table row`);
    for (const k of documented) assert(mod.KNOWN_OPTIONS.has(k), `v14b README: table row \`${k}\` is not a known option`);
    for (const s of ["## ⚡ Watts et cos φ", "### Watts and power factor", "| `non_active_var` |", "| `active_power_entity` |",
      "Watts estimés", "pas une facture", "not a bill"]) {
      assert(readme.includes(s), `v14b README: missing "${s}"`);
    }
  } catch (err) {
    failures.push(`unhandled error: ${err.stack || err}`);
  }
  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests-v14b (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests-v14b (${checks} assertions)`);
  }
}

/* ── v2.0: ZLinky One's own cards (hero + energy) ────────────────────────── */
{
  failures = [];
  checks = 0;
  const P = "sensor.compteur_electrique_";
  const near = (a, b, eps = 1e-6) => a !== null && b !== null && Math.abs(a - b) <= eps;
  try {
    // ── hero helpers ──
    assert(near(mod.heroWatts(731, 414), Math.sqrt(731 * 731 - 414 * 414)) && Math.round(mod.heroWatts(731, 414)) === 602,
      "v20 heroWatts: P = sqrt(S² − N²) (731 VA, N 414 -> 602 W)");
    assert(mod.heroWatts(300, 414) === 0, "v20 heroWatts: S below N clamps to 0, never NaN");
    assert(mod.heroWatts("unknown", 414) === null && mod.heroWatts("unavailable", 0) === null, "v20 heroWatts: no reading -> null");
    assert(mod.heroWatts("731", null) === 731 && mod.heroWatts(731, 0) === 731, "v20 heroWatts: no model -> the VA figure itself");
    const load = mod.heroLoad(731, 6000);
    assert(load.pct === 12 && load.level === "good", `v20 heroLoad: 731/6000 -> 12 % good (${JSON.stringify(load)})`);
    assert(mod.heroLoad(3600, 6000).level === "warn" && mod.heroLoad(3599, 6000).level === "good", "v20 heroLoad: warn from 60 %");
    assert(mod.heroLoad(5100, 6000).level === "crit" && mod.heroLoad(5099, 6000).level === "warn", "v20 heroLoad: crit from 85 %");
    assert(mod.heroLoad(731, 0) === null && mod.heroLoad("unknown", 6000) === null, "v20 heroLoad: unknown contract or reading -> null");
    const prices = { hc_bleu: 0.1356, hp_bleu: 0.1654, hc_blanc: 0.1536, hp_blanc: 0.1921, hc_rouge: 0.1615, hp_rouge: 0.7295 };
    const stOf = (m) => (eid) => (eid in m ? m[eid] : null);
    const tempoCfg = { tariff: "tempo", period: "s.ltarf", prices, tempo: { today: "s.today", tomorrow: "s.tomorrow", hc: "b.hc" } };
    let per = mod.heroPeriod(tempoCfg, stOf({ "s.ltarf": "HP  BLEU", "s.today": "Bleu", "s.tomorrow": "Rouge", "b.hc": "off" }));
    assert(per.hc === false && per.color === "bleu" && per.key === "hp_bleu" && per.price === 0.1654 && per.tomorrow === "rouge",
      `v20 heroPeriod: meter label HP BLEU (${JSON.stringify(per)})`);
    // 02:00 on the night after a red day: the meter still bills HC ROUGE while
    // the calendar-day colour published by RTE may already say otherwise.
    per = mod.heroPeriod(tempoCfg, stOf({ "s.ltarf": "HC ROUGE", "s.today": "Bleu", "b.hc": "on" }));
    assert(per.key === "hc_rouge" && per.price === 0.1615 && per.color === "rouge", `v20 heroPeriod: the meter label wins for the price (${JSON.stringify(per)})`);
    per = mod.heroPeriod(tempoCfg, stOf({ "s.ltarf": "unavailable", "s.today": "Blanc", "b.hc": "on" }));
    assert(per.key === "hc_blanc" && per.hc === true, `v20 heroPeriod: RTE fills in when the meter label is missing (${JSON.stringify(per)})`);
    per = mod.heroPeriod({ tariff: "base", period: "s.ltarf", prices: { base: 0.2 } }, stOf({ "s.ltarf": "BASE" }));
    assert(per.key === "base" && per.hc === null && per.price === 0.2, `v20 heroPeriod: BASE has no off-peak notion (${JSON.stringify(per)})`);
    per = mod.heroPeriod({ tariff: "hchp", period: "s.ltarf", prices: { hc: 0.15, hp: 0.2 } }, stOf({ "s.ltarf": "HEURE CREUSE" }));
    assert(per.key === "hc" && per.price === 0.15, `v20 heroPeriod: HEURE CREUSE -> hc (${JSON.stringify(per)})`);
    per = mod.heroPeriod({ tariff: "hchp", period: "s.ltarf", prices: { hc: 0.15, hp: 0.2 } }, stOf({ "s.ltarf": "HEURE PLEINE" }));
    assert(per.key === "hp" && per.price === 0.2, `v20 heroPeriod: HEURE PLEINE -> hp (${JSON.stringify(per)})`);
    const idx = { hc_bleu: "a", hp_bleu: "b" };
    let day = mod.heroToday(idx, prices, { hc_bleu: 100, hp_bleu: 200 }, { hc_bleu: 101.5, hp_bleu: 203 });
    assert(near(day.kwh, 4.5) && near(day.eur, 1.5 * 0.1356 + 3 * 0.1654), `v20 heroToday: index deltas × prices (${JSON.stringify(day)})`);
    day = mod.heroToday({ hc_bleu: "a", x: "c" }, prices, { hc_bleu: 100, x: 5 }, { hc_bleu: 101, x: 6 });
    assert(near(day.kwh, 2) && day.eur === null, "v20 heroToday: energy without a price -> no cost rather than a wrong one");
    day = mod.heroToday(idx, prices, { hc_bleu: 100, hp_bleu: 200 }, { hc_bleu: 99, hp_bleu: 201 });
    assert(near(day.kwh, 1), "v20 heroToday: an index that went backwards is left out");
    assert(mod.heroToday(idx, prices, null, { hc_bleu: 1, hp_bleu: 2 }).kwh === null, "v20 heroToday: no midnight reading -> null");
    const b = mod.heroBuckets([{ s: "100", lu: 1 }, { s: "300", lu: 2 }, { s: "unknown", lu: 3 }, { s: "500", lu: 650 }], 0, 1200e3, 4);
    assert(b.max[0] === 300 && b.mean[0] === 200 && b.max[1] === null && b.max[2] === 500 && b.max[3] === 500 && b.mean[3] === 500,
      `v20 heroBuckets: an "unknown" row ends a reading, the last one stands until the end (${JSON.stringify(b.max)})`);
    // the recorder stores changes only: 3000 VA from 12:00:10, 100 VA at 12:09:50 (audit D3)
    const hold = mod.heroBuckets([{ s: "3000", lu: 10 }, { s: "100", lu: 590 }], 0, 900e3, 3);
    assert(hold.max[0] === 3000 && hold.mean[0] === 3000 && hold.max[1] === 3000 && Math.abs(hold.mean[1] - (3000 * 290 + 100 * 10) / 300) < 1e-6 && hold.mean[2] === 100,
      `v20 heroBuckets: a slot without a new row keeps the standing value, means are time-weighted (${JSON.stringify(hold.mean)})`);
    const silent = mod.heroBuckets([{ s: "400", lu: 0 }], 0, 3600e3, 4);
    assert(silent.mean[0] === 400 && silent.mean[1] !== null && silent.mean[2] === null && silent.mean[3] === null, "v20 heroBuckets: a reading does not stand past 16 min of silence");
    assert(JSON.stringify(mod.heroBaseline({ a: "s.a", b: "s.b" }, { "s.a": [{ state: 10 }, { state: 12.5 }, { state: null }] })) === JSON.stringify({ a: 12.5, b: null }),
      "v20 heroBaseline: last 5-minute state before midnight, null without statistics");
    // ── watts curve (audit E1): fitted on the meter's own half-hours ──
    const slotsOf = (f, list) => list.map((sm) => ({ s_mean: sm, p: f(sm) }));
    const sRange = Array.from({ length: 40 }, (_, i) => 460 + i * 40);
    const cv = mod.fitWattsCurve(slotsOf((x) => 1.06 * x - 190, sRange));
    assert(cv && Math.abs(cv.a - 1.06) < 1e-3 && Math.abs(cv.b + 190) < 1 && cv.err < 0.01 && cv.lo > 460 && cv.hi < 2020, `v20 fitWattsCurve: recovers the line (${JSON.stringify(cv)})`);
    const noisy = slotsOf((x) => 1.06 * x - 190, sRange); noisy[7].p = 40; noisy[20].p = 200;
    const cvN = mod.fitWattsCurve(noisy);
    assert(cvN && Math.abs(cvN.a - 1.06) < 0.02, `v20 fitWattsCurve: two odd half-hours do not tilt the line (${JSON.stringify(cvN)})`);
    assert(mod.fitWattsCurve(slotsOf((x) => 1.06 * x - 190, sRange.slice(0, 20))) === null, "v20 fitWattsCurve: fewer than 24 half-hours carry no curve");
    assert(mod.fitWattsCurve(slotsOf((x) => 0.7 * x, Array.from({ length: 40 }, (_, i) => 500 + i))) === null, "v20 fitWattsCurve: too narrow a range of loads carries no curve");
    assert(Math.abs(mod.modelWatts(cv.lo, cv) - (cv.a * cv.lo + cv.b)) < 1 && Math.abs(mod.modelWatts(cv.lo / 2, cv) - (cv.a * cv.lo + cv.b) / 2) < 1, "v20 modelWatts: constant power factor below the observed range");
    assert(Math.abs(mod.modelWatts(cv.hi + 0.001, cv) - mod.modelWatts(cv.hi, cv)) < 1 && mod.modelWatts(6000, cv) < 6000 && mod.modelWatts(6000, cv) > 5950, "v20 modelWatts: continuous at the top, resistive above it");
    assert(mod.modelWatts(1000, 424) === Math.sqrt(1000 ** 2 - 424 ** 2) && mod.modelWatts(300, 424) === 0 && mod.modelWatts(700, 0) === 700 && mod.heroWatts("1000", cv) === mod.modelWatts(1000, cv),
      "v20 modelWatts: constant N and no model still work, the hero takes a curve");
    assert(JSON.stringify(mod.missingPriceKeys({ tempo: { hc_bleu: 0.13, hp_bleu: 0.16 } }, "tempo")) === JSON.stringify(["hc_blanc", "hp_blanc", "hc_rouge", "hp_rouge"]) &&
      mod.missingPriceKeys({ hc: 0.2, hp: 0.25 }, "hchp").length === 0 && mod.missingPriceKeys({ hc: 0.2 }, "hchp").join() === "hp" && mod.missingPriceKeys(null, "tempo").length === 0,
      "v20 missingPriceKeys: the periods a price list leaves out");
    assert(JSON.stringify(mod.heroScale(3644)) === JSON.stringify({ top: 4000, ticks: [2000, 4000] }), "v20 heroScale: 3644 -> 2000/4000");
    assert(mod.heroScale(6000).top === 6000 && mod.heroScale(0.4).top > 0, "v20 heroScale: clean ceilings");

    // ── energy helpers: a real pattern — an outage then the index catching up ──
    const D0 = Date.UTC(2026, 11, 9, 23); // 10 Dec 2026 00:00 Europe/Paris
    const DAY = 24 * 3600e3;
    const hc = [3, 3, 3, 3, 0, 0, 0, 12, 3, 1];
    const hp = [7, 8, 7, 8, 0, 0, 0, 30, 7, 2];
    const rows = (arr, base) => arr.map((change, i) => ({ start: D0 + i * DAY, end: D0 + (i + 1) * DAY, change, state: base + arr.slice(0, i + 1).reduce((a, c) => a + c, 0) }));
    const stats = { a: rows(hc, 1000), b: rows(hp, 2000) };
    const days = mod.energyDays(stats, idx, prices);
    assert(days.length === 10 && near(days[0].total, 10) && near(days[0].cost, 3 * 0.1356 + 7 * 0.1654), "v20 energyDays: one record per day with its cost");
    assert(days.map((d) => (d.gap ? "g" : d.catchup ? "c" : ".")).join("") === "....gggc..",
      `v20 energyDays: zero days then a block = outage + catch-up (${days.map((d) => (d.gap ? "g" : d.catchup ? "c" : ".")).join("")})`);
    const quiet = mod.energyDays({ a: rows([3, 3, 3, 0, 3, 3], 0) }, { hc_bleu: "a" }, prices);
    assert(quiet.every((d) => !d.gap && !d.catchup), "v20 energyDays: a true zero day followed by a normal day is not an outage");
    assert(mod.energyDays({ a: [{ start: D0, change: -5, state: 1 }] }, { hc_bleu: "a" }, prices)[0].total === 0, "v20 energyDays: a replaced meter never gives a negative day");
    assert(near(mod.energyCost({ hc_bleu: 2, hp_rouge: 0 }, { hc_bleu: 0.1 }), 0.2) && mod.energyCost({ zz: 1 }, prices) === null, "v20 energyCost");
    assert(mod.energyMedian([5, 1, 3]) === 3 && mod.energyMedian([1, 3]) === 2 && mod.energyMedian([]) === null, "v20 energyMedian");
    const ymd = mod.energyYmd(Date.UTC(2026, 11, 31, 23, 30), "Europe/Paris");
    assert(ymd.ym === "2027-01" && ymd.day === 1, `v20 energyYmd: the day is read in Home Assistant's time zone (${JSON.stringify(ymd)})`);
    const now = D0 + 9 * DAY + 15 * 3600e3; // 19 Dec, 15:00
    const sum = mod.energySummary(days, { now, timeZone: "Europe/Paris" });
    const mtd = hc.reduce((a, c) => a + c, 0) + hp.reduce((a, c) => a + c, 0);
    assert(near(sum.today.total, 3) && near(sum.yesterday.total, 10) && near(sum.month.kwh, mtd) && sum.month.days === 10,
      `v20 energySummary: today / yesterday / month to date (${JSON.stringify(sum.month)})`);
    // usual = mean of the last complete normal days (the outage and its block are left out): 10, 11, 10, 11, 10
    assert(sum.usual.days === 5 && near(sum.usual.kwh, 10.4), `v20 energySummary: usual day excludes the outage (${JSON.stringify(sum.usual)})`);
    assert(sum.projection.days_left === 12 && near(sum.projection.kwh, mtd + (10.4 - 3) + 12 * 10.4),
      `v20 energySummary: end of month = month so far + rest of today + 12 usual days (${sum.projection.kwh})`);
    const live = { kwh: { hc_bleu: 1, hp_bleu: 4 }, total: 5, cost: 0.8 };
    assert(near(mod.energySummary(days, { now, timeZone: "Europe/Paris", live }).month.kwh, mtd + 2), "v20 energySummary: live indexes replace the running day");
    assert(mod.energySummary([], { now }).today === null && mod.energySummary(days.slice(8), { now, timeZone: "Europe/Paris" }).projection === null,
      "v20 energySummary: no estimate under three comparable days");
    const hourly = [];
    for (let h = -7 * 24; h < 15; h++) hourly.push({ start: D0 + 9 * DAY + h * 3600e3, end: D0 + 9 * DAY + (h + 1) * 3600e3, change: 0.5 });
    const pace = mod.energyPace(hourly, { now: now + 1800e3, dayStart: D0 + 9 * DAY, todayKwh: 3.875 });
    assert(pace && pace.days === 7 && near(pace.usual, 7.75) && near(pace.ratio, 0.5), `v20 energyPace: same time of day over 7 days (${JSON.stringify(pace)})`);
    const paceSkip = mod.energyPace(hourly, { now, dayStart: D0 + 9 * DAY, todayKwh: 3, skip: [D0 + 8 * DAY, D0 + 7 * DAY] });
    assert(paceSkip.days === 5, "v20 energyPace: outage days are left out of the comparison");
    assert(mod.energyPace(hourly, { now: D0 + 9 * DAY + 3600e3, dayStart: D0 + 9 * DAY, todayKwh: 1 }) === null, "v20 energyPace: too early in the day -> nothing");
    assert(mod.energyPace(hourly.slice(-40), { now, dayStart: D0 + 9 * DAY, todayKwh: 3 }) === null, "v20 energyPace: under three days of history -> nothing");

    // ── audit: clock changes, HC/HP order read from the meter, Tempo cycle, scale without a contract ──
    {
      const PARIS = "Europe/Paris";
      const at = (y, mo, d, h, mi = 0) => Date.UTC(y, mo - 1, d, h, mi);
      assert(mod.energyDayStart(at(2026, 12, 19, 14, 30), PARIS) === at(2026, 12, 18, 23), "audit energyDayStart: a winter day starts at 23:00 UTC");
      assert(mod.energyDayStart(at(2026, 7, 14, 21, 59), PARIS) === at(2026, 7, 13, 22) && mod.energyDayStart(at(2026, 7, 14, 22), PARIS) === at(2026, 7, 14, 22),
        "audit energyDayStart: a summer day, and midnight itself");
      assert(mod.energyDayStart(at(2026, 3, 29, 10), PARIS) === at(2026, 3, 28, 23) && mod.energyDayStart(at(2026, 3, 29, 21, 59), PARIS) === at(2026, 3, 28, 23) &&
        mod.energyDayStart(at(2026, 3, 29, 22), PARIS) === at(2026, 3, 29, 22), "audit energyDayStart: the 23-hour day of March");
      assert(mod.energyDayStart(at(2026, 10, 25, 0, 30), PARIS) === at(2026, 10, 24, 22) && mod.energyDayStart(at(2026, 10, 25, 22, 59), PARIS) === at(2026, 10, 24, 22) &&
        mod.energyDayStart(at(2026, 10, 25, 23), PARIS) === at(2026, 10, 25, 23), "audit energyDayStart: the 25-hour day of October");
      assert(mod.energyDayStart(at(2026, 12, 19, 14, 30), "UTC") === at(2026, 12, 19, 0) && Number.isFinite(mod.energyDayStart(at(2026, 12, 19, 14, 30), "Not/AZone")),
        "audit energyDayStart: another zone, and an unknown one falls back to the local clock");
      // the week after the October change: 5 kWh in the hour after local midnight, 1 kWh every other hour
      const H = 3600e3;
      const shape = [];
      for (let t = at(2026, 10, 18, 22); t < at(2026, 10, 29, 23); t += H) shape.push({ start: t, end: t + H, change: mod.energyDayStart(t, PARIS) === t ? 5 : 1 });
      const today = at(2026, 10, 27, 23); // 28 October, 00:00 in Paris
      const aware = mod.energyPace(shape, { now: today + 10 * H, dayStart: today, todayKwh: 14, timeZone: PARIS });
      const naive = mod.energyPace(shape, { now: today + 10 * H, dayStart: today, todayKwh: 14 });
      assert(aware && aware.days === 7 && near(aware.usual, 14) && near(aware.ratio, 1), `audit energyPace: each earlier day starts at its own midnight (${JSON.stringify(aware)})`);
      assert(naive && naive.usual < 14, "audit energyPace: without the zone, days before the change start an hour late (what the card no longer does)");

      const hmap = { current_price: "s.l", current_index_tarif: "s.n", current_tier1_summ_delivered: "s.e1", current_tier2_summ_delivered: "s.e2" };
      const hst = (l, n) => ({ "s.l": { state: l }, ...(n === undefined ? {} : { "s.n": { state: String(n) } }) });
      const ord = (l, n) => JSON.stringify(mod.hchpOrder(hst(l, n), hmap));
      const USUAL = JSON.stringify({ hc: 1, hp: 2, swapped: false, checked: true });
      const SWAPPED = JSON.stringify({ hc: 2, hp: 1, swapped: true, checked: true });
      const UNKNOWN = JSON.stringify({ hc: 1, hp: 2, swapped: false, checked: false });
      assert(ord("HEURES CREUSES", 1) === USUAL && ord("HEURE PLEINE", 2) === USUAL && ord("HC", "1.0") === USUAL, "audit hchpOrder: the meter confirms EASF01 = off-peak");
      assert(ord("HEURE CREUSE", 2) === SWAPPED && ord("HEURES PLEINES", 1) === SWAPPED && ord("HP", 1) === SWAPPED, "audit hchpOrder: the meter says EASF01 = peak -> swapped");
      assert(ord("HEURES CREUSES") === UNKNOWN && ord("unavailable", 2) === UNKNOWN && ord("HEURE NORMALE", 1) === UNKNOWN && ord("HEURES CREUSES", 3) === UNKNOWN &&
        JSON.stringify(mod.hchpOrder(null, null)) === UNKNOWN, "audit hchpOrder: nothing to read -> the usual order, flagged unchecked");
      const flows = { energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: "s.e1", number_energy_price: 0.25 }, { stat_energy_from: "s.e2", number_energy_price: 0.16 }] }] };
      const epSwap = mod.energyPricesFromPrefs(flows, hmap, "hchp", hst("HEURES PLEINES", 1));
      const epUsual = mod.energyPricesFromPrefs(flows, hmap, "hchp", hst("HEURES PLEINES", 2));
      assert(epSwap.prices.hc === 0.16 && epSwap.prices.hp === 0.25 && epUsual.prices.hc === 0.25 && epUsual.prices.hp === 0.16,
        `audit energyPricesFromPrefs: Energy-dashboard prices follow the order the meter gives (${JSON.stringify([epSwap.prices, epUsual.prices])})`);
      const triFx = JSON.parse(readFileSync(join(fixturesDir, "tri-hchp-synthetic.json"), "utf8"));
      const T1 = "sensor.linky_tri_current_tier1_summ_delivered";
      const T2 = "sensor.linky_tri_current_tier2_summ_delivered";
      const heroOf = async (fx) => collectCards((await generateAll({ ...fx, config: { ...(fx.config ?? {}), own_cards: true } })).viewConfigs.get("apercu")).find((c) => c.type === "custom:zlinky-hero-card");
      const heroUsual = await heroOf(triFx);
      const swappedFx = structuredClone(triFx);
      swappedFx.states["sensor.linky_tri_current_index_tarif"].state = "2"; // "HEURE CREUSE" while index 2 is being filled
      const heroSwapped = await heroOf(swappedFx);
      assert(heroUsual.indexes.hc === T1 && heroUsual.indexes.hp === T2, "audit HC/HP order: the usual meter keeps EASF01 = off-peak");
      assert(heroSwapped.indexes.hc === T2 && heroSwapped.indexes.hp === T1, `audit HC/HP order: a meter filling index 2 off-peak gets its indexes swapped (${JSON.stringify(heroSwapped.indexes)})`);
      const legacySwapped = await generateAll(swappedFx);
      const tFr = mod.makeT("fr");
      const rowNames = collectCards([...legacySwapped.viewConfigs.values()]).filter((c) => c.type === "entities").flatMap((c) => c.entities || []).map((e) => e.name || "");
      assert(rowNames.some((n) => n.startsWith("EASF01") && n.includes(tFr("tariff.hp"))) && rowNames.some((n) => n.startsWith("EASF02") && n.includes(tFr("tariff.hc"))),
        "audit HC/HP order: the index table names EASF01 peak and EASF02 off-peak on a swapped meter");

      assert(mod.tempoBlueDays(new Date(2026, 11, 19)) === 300 && mod.tempoBlueDays(new Date(2027, 7, 31)) === 300, "audit tempoBlueDays: an ordinary cycle has 300 blue days");
      assert(mod.tempoBlueDays(new Date(2027, 8, 1)) === 301 && mod.tempoBlueDays(new Date(2028, 1, 29)) === 301 && mod.tempoBlueDays(new Date(2028, 7, 31)) === 301 &&
        mod.tempoBlueDays(new Date(2028, 8, 1)) === 300, "audit tempoBlueDays: the cycle that holds a 29 February has 301");
      assert(mod.tempoBlueDays(new Date(2099, 9, 1)) === 300 && mod.tempoBlueDays() >= 300, "audit tempoBlueDays: 2100 is not a leap year");

      const noPref = structuredClone(triFx);
      noPref.states["sensor.linky_tri_available_power"].state = "unknown";
      const gaugeOf = async (fx) => collectCards((await generateAll(fx)).viewConfigs.get("apercu")).find((c) => c.type === "gauge");
      const gNo = await gaugeOf(noPref);
      const gMax = await gaugeOf({ ...noPref, config: { ...(noPref.config ?? {}), gauge_max: 12000 } });
      const gPref = await gaugeOf(triFx);
      assert(gNo && gNo.max === 9000 && !("severity" in gNo), `audit gauge: no contract and no gauge_max -> a 9000 VA scale without warning colours (${JSON.stringify(gNo)})`);
      assert(gMax.max === 12000 && gMax.severity.yellow === 7200 && gMax.severity.red === 10200 && gPref.max === 9000 && gPref.severity.red === 7650,
        "audit gauge: the colours come back with gauge_max or a known contract");
    }

    // ── status register and relays (bit positions: Enedis TIC specification) ──
    const sg = mod.decodeStge("013AC401"); // a real Tempo meter, blue day, peak hours
    assert(sg.contact_open === true && sg.breaker === 0 && !sg.cover_open && !sg.overvoltage && !sg.overpower && !sg.producer && !sg.energy_negative,
      `v20 decodeStge 013AC401: low byte (${JSON.stringify(sg)})`);
    assert(sg.supplier_index === 2 && sg.distributor_index === 4 && !sg.clock_degraded && sg.tic_standard === true, "v20 decodeStge 013AC401: supplier index 2 (HP Bleu), distributor index 4, standard TIC");
    assert(sg.euridis === 3 && sg.plc_status === 1 && sg.plc_sync === false, "v20 decodeStge 013AC401: Euridis with security, PLC New/Lock, not synchronised");
    assert(sg.tempo_today === "bleu" && sg.tempo_tomorrow === null && sg.peak_notice === 0 && sg.peak_active === 0, "v20 decodeStge 013AC401: blue today, tomorrow not announced");
    const sg2 = mod.decodeStge("003A4801"); // the sample of the Enedis specification
    assert(sg2.supplier_index === 3 && sg2.distributor_index === 2 && sg2.tempo_today === null && sg2.contact_open === true, `v20 decodeStge 003A4801 (${JSON.stringify(sg2)})`);
    const sg3 = mod.decodeStge("ffffffff");
    assert(sg3.breaker === 7 && sg3.supplier_index === 16 && sg3.tempo_today === "rouge" && sg3.tempo_tomorrow === "rouge" && sg3.peak_active === 3 && sg3.raw === "FFFFFFFF",
      "v20 decodeStge: the top bit is read as unsigned");
    assert(mod.decodeStge("0B3AD480").tempo_today === "rouge" && mod.decodeStge("0B3AD480").tempo_tomorrow === "blanc" && mod.decodeStge("0B3AD480").overpower === true &&
      mod.decodeStge("0B3AD480").supplier_index === 6 && mod.decodeStge("0B3AD480").contact_open === false, "v20 decodeStge: red day, white tomorrow, over the contract, index 6");
    for (const bad of ["", "unknown", "13AC401", "013AC4011", "013AC40G", null, 12]) assert(mod.decodeStge(bad) === null, `v20 decodeStge: ${JSON.stringify(bad)} is not a register`);
    assert(JSON.stringify(mod.stgeAlerts(sg)) === "[]" && mod.stgeAlerts(null).length === 0, "v20 stgeAlerts: a normal register raises nothing");
    assert(JSON.stringify(mod.stgeAlerts(mod.decodeStge("00020092")).map((a) => a.key)) === JSON.stringify(["breaker_1", "overpower", "cover_open"]) &&
      mod.stgeAlerts(mod.decodeStge("00020092"))[0].level === "crit", "v20 stgeAlerts: breaker open on over-power, worst first");
    assert(mod.stgeAlerts(mod.decodeStge("10010040")).map((a) => a.key).join() === "overvoltage,peak_notice,clock_degraded", "v20 stgeAlerts: over-voltage, peak notice, degraded clock");
    assert(JSON.stringify(mod.decodeRelais("5")) === JSON.stringify([true, false, true, false, false, false, false, false]), "v20 decodeRelais: bit 0 = relay 1 (the physical contact)");
    assert(mod.decodeRelais(0).every((r) => r === false) && mod.decodeRelais(255).every((r) => r === true), "v20 decodeRelais: 0 and 255");
    for (const bad of ["unknown", -1, 256, 1.5, null]) assert(mod.decodeRelais(bad) === null, `v20 decodeRelais: ${JSON.stringify(bad)} is unreadable`);
    // Tempo colours straight from the meter when no RTE integration is installed
    const noCloud = { tariff: "tempo", period: "s.ltarf", stge: "s.stge", prices };
    per = mod.heroPeriod(noCloud, stOf({ "s.ltarf": "HP  BLEU", "s.stge": "053AC401" }));
    assert(per.today === "bleu" && per.tomorrow === "bleu" && per.key === "hp_bleu", `v20 heroPeriod: tomorrow's colour from STGE (${JSON.stringify(per)})`);
    per = mod.heroPeriod(noCloud, stOf({ "s.ltarf": "unknown", "s.stge": "0B3AD480" }));
    assert(per.today === "rouge" && per.tomorrow === "blanc" && per.key === null, `v20 heroPeriod: colours without the label, but no price key without HC/HP (${JSON.stringify(per)})`);
    per = mod.heroPeriod({ ...tempoCfg, stge: "s.stge" }, stOf({ "s.ltarf": "HP  BLEU", "s.today": "Bleu", "s.tomorrow": "Rouge", "s.stge": "053AC401" }));
    assert(per.tomorrow === "rouge", "v20 heroPeriod: an RTE announcement wins over the register for tomorrow");

    // ── load-curve step read from the cadence of the CCASN changes (audit D1) ──
    {
      const rowsEvery = (min, n, skip = () => false) => Array.from({ length: n }, (_, i) => i).filter((i) => !skip(i)).map((i) => ({ s: String(300 + (i % 7) * 10 + i), lu: i * min * 60 + 8 }));
      assert(mod.detectSlotMs(rowsEvery(30, 60, (i) => i % 5 === 3)) === 30 * 60e3, "v20 detectSlotMs: 30 min, with unchanged half-hours missing");
      assert(mod.detectSlotMs(rowsEvery(60, 40)) === 60 * 60e3 && mod.detectSlotMs(rowsEvery(15, 80, (i) => i % 9 === 4)) === 15 * 60e3 && mod.detectSlotMs(rowsEvery(10, 80)) === 10 * 60e3,
        "v20 detectSlotMs: 60, 15 and 10 minute load curves");
      assert(mod.detectSlotMs(rowsEvery(60, 5)) === 30 * 60e3 && mod.detectSlotMs(null) === 30 * 60e3, "v20 detectSlotMs: too little history keeps 30 min");
      const hourly = mod.computeNonActiveFromHistory(
        Array.from({ length: 60 * 48 }, (_, i) => ({ s: String(600 + 200 * Math.sin(i / 90)), lu: i * 60 })),
        Array.from({ length: 47 }, (_, i) => ({ s: String(Math.round(0.8 * (600 + 200 * Math.sin((i * 60 + 30) / 90)))), lu: (i + 1) * 3600 + 8 })));
      assert(hourly.slot_min === 60 && hourly.slots.length >= 40 && hourly.slots.every((x) => Math.abs(x.cos - 0.8) < 0.05), `v20 estimator: an hourly load curve is paired with hourly means (${hourly.slot_min}, ${hourly.slots.length})`);
    }

    // ── audit D6 / D13: EJP is not HC/HP, a price entity is read with its unit ──
    {
      const hs = (o) => ({ states: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { state: v }])) });
      assert(mod.detectTariff(hs({ "s.ngtf": "EJP", "s.t1": "100", "s.t2": "5" }), { current_tarif: "s.ngtf", current_tier1_summ_delivered: "s.t1", current_tier2_summ_delivered: "s.t2" }) === "unknown" &&
        mod.detectTariff(hs({ "s.l": "HEURE NORMALE", "s.t1": "100", "s.t2": "5" }), { current_price: "s.l", current_tier1_summ_delivered: "s.t1", current_tier2_summ_delivered: "s.t2" }) === "unknown" &&
        mod.detectTariff(hs({ "s.l": "HEURE CREUSE" }), { current_price: "s.l" }) === "hchp",
        "v20 detectTariff: an EJP contract is not labelled Heures Creuses / Heures Pleines");
      const sc = mod.priceUnitScale;
      assert(sc("EUR/kWh") === 1 && sc("€/kWh") === 1 && sc(undefined) === 1 && sc("") === 1 && sc("c€/kWh") === 0.01 && sc("ct/kWh") === 0.01 && sc("cEUR/kWh") === 0.01 &&
        sc("€/MWh") === 0.001 && sc("EUR/Wh") === 1000, "v20 priceUnitScale: cents, MWh and Wh are brought back to currency per kWh");
    }

    // ── insights: standby load, contract fit, voltage, red days ──
    {
      const H = 3600e3;
      const day0 = Date.UTC(2026, 11, 1);
      const hours = (days, f) => Array.from({ length: days * 24 }, (_, i) => ({ start: day0 + i * H, mean: f(i % 24, Math.floor(i / 24)) }));
      const sb = mod.standbyLoad(hours(10, (h) => (h < 6 ? 300 : 300 + 60 * h)), "UTC");
      assert(sb && sb.days === 10 && sb.watts === 300 && Math.abs(sb.kwh_year - 2628) < 1e-9, `v20 standbyLoad: the daily floor, 300 W = 2 628 kWh a year (${JSON.stringify(sb)})`);
      const odd = mod.standbyLoad(hours(10, (h, d) => (h === 3 && d === 4 ? 2 : h < 6 ? 300 : 900)), "UTC");
      assert(odd.watts === 300, "v20 standbyLoad: one odd hour does not set the floor");
      const frozen = mod.standbyLoad(hours(10, (h, d) => (d >= 2 && d <= 7 ? 512 : h < 6 ? 300 : 900)), "UTC");
      assert(frozen.watts === 300 && frozen.days === 4, `v20 standbyLoad: days frozen at one value (measurement outage) are left out (${JSON.stringify(frozen)})`);
      assert(mod.standbyLoad(hours(2, () => 300), "UTC") === null && mod.standbyLoad(null) === null && mod.standbyLoad(hours(10, (h) => (h < 12 ? 300 : null)), "UTC") === null,
        "v20 standbyLoad: needs 3 full days");
      const tp = { hc_bleu: 0.1296, hp_bleu: 0.1609, hc_blanc: 0.1486, hp_blanc: 0.1894, hc_rouge: 0.1568, hp_rouge: 0.7562 };
      const flat = mod.flatLoadPrice("tempo", tp);
      const want = (300 * (8 * 0.1296 + 16 * 0.1609) + 43 * (8 * 0.1486 + 16 * 0.1894) + 22 * (8 * 0.1568 + 16 * 0.7562)) / 24 / 365;
      assert(Math.abs(flat - want) < 1e-12 && mod.flatLoadPrice("tempo", { ...tp, hp_blanc: undefined }) === null && Math.abs(mod.flatLoadPrice("hchp", { hc: 0.2, hp: 0.26 }) - 0.24) < 1e-12 &&
        mod.flatLoadPrice("base", { base: 0.2516 }) === 0.2516 && mod.flatLoadPrice("hchp+", {}) === null, `v20 flatLoadPrice: the tariff calendar (${flat})`);
      const dp = mod.dailyPeaks([{ s: "2090", lu: day0 / 1000 + 100 }, { s: "2090", lu: day0 / 1000 + 4000 }, { s: "3400", lu: day0 / 1000 + 86400 + 60 }, { s: "unknown", lu: day0 / 1000 + 90000 }, { s: "3400", lu: day0 / 1000 + 2 * 86400 + 5 }], "UTC");
      assert(JSON.stringify(dp) === "[2090,3400,3400]", `v20 dailyPeaks: one peak per day, equal peaks on two days stay two (${JSON.stringify(dp)})`);
      const fit = (list, pref, tariff) => mod.peakAdvice(list, pref, tariff);
      assert(fit([2090, 3400, 3150], 6000, "tempo").verdict === "ok" && fit([2090, 3400], 6000, "tempo").pct === 57 && fit([5200], 6000, "tempo").verdict === "tight" && fit([6100, 300], 6000, "base").verdict === "over",
        "v20 peakAdvice: ok, tight at 85 %, over at 100 %");
      assert(fit([2000, 2100, 2200, 1900, 2300, 2400, 2000], 6000, "base").lower === 3 && fit([2000, 2100, 2200, 1900, 2300, 2400, 2000], 6000, "tempo").verdict === "ok" &&
        fit([2000, 2100, 2200, 1900, 2300, 2400], 6000, "base").verdict === "ok" && fit([4000, 4100, 4200, 3900, 4300, 4700, 4000], 9000, "tempo").lower === 6 && fit([2500, 2400, 2300, 2200, 2100, 2000, 1900], 6000, "base").verdict === "ok",
        "v20 peakAdvice: a lower contract needs a week of peaks under 80 % of it, and 6 kVA is the floor outside Base");
      assert(fit([], 6000, "base") === null && fit([3000], null, "base") === null, "v20 peakAdvice: nothing without peaks or contract");
      const vq = mod.voltageQuality([236, 238, 241, 239, 237, 240, "unknown", 0].map((x) => ({ s: String(x) })));
      assert(vq.ok && vq.min === 236 && vq.max === 241 && vq.n === 6 && mod.voltageQuality([230, 231, 232].map((x) => ({ s: String(x) }))) === null &&
        mod.voltageQuality([236, 238, 255, 239, 204, 240].map((x) => ({ s: String(x) }))).out === 2, "v20 voltageQuality: 207–253 V band, unreadable rows ignored");
      const ta = mod.tempoAdvice({ today: "bleu", tomorrow: "rouge", hc: false }, tp);
      assert(ta.when === "next" && ta.price === 0.7562 && Math.abs(ta.ratio - 0.7562 / 0.1609) < 1e-12 && mod.tempoAdvice({ today: "rouge", tomorrow: "blanc", hc: false }, tp).when === "now" &&
        mod.tempoAdvice({ today: "rouge", tomorrow: "blanc", hc: true }, tp) === null && mod.tempoAdvice({ today: "bleu", tomorrow: "blanc", hc: false }, tp) === null && mod.tempoAdvice(null, tp) === null,
        "v20 tempoAdvice: a red day announced or running in peak hours");
    }

    // ── blueprints: every `!input` is declared, every input is used, the source names the file ──
    {
      const bpDir = join(dirname(fileURLToPath(import.meta.url)), "..", "blueprints", "automation", "zlinky_one");
      const files = readdirSync(bpDir).filter((f) => f.endsWith(".yaml"));
      assert(files.length === 7, `v20 blueprints: seven files (${files.join(", ")})`);
      for (const f of files) {
        const text = readFileSync(join(bpDir, f), "utf8").replace(/\r\n/g, "\n");
        const [head, body = ""] = text.split(/\n(?=mode: )/);
        const declared = [...head.slice(head.indexOf("\n  input:\n")).matchAll(/^    ([a-z_]+):$/gm)].map((m) => m[1]);
        const used = new Set([...body.matchAll(/!input ([a-z_]+)/g)].map((m) => m[1]));
        assert(declared.length > 0 && declared.every((k) => used.has(k)) && [...used].every((k) => declared.includes(k)),
          `v20 blueprint ${f}: inputs declared [${declared}] and used [${[...used]}] must match`);
        assert(text.includes(`source_url: https://github.com/altzone/zlinky-one/blob/main/blueprints/automation/zlinky_one/${f}\n`) && /^  name: "ZLinky One — /m.test(text) && /^    min_version: /m.test(text),
          `v20 blueprint ${f}: name, source_url and min_version`);
        assert(!/[ \t]\n/.test(text) && !text.includes("\t"), `v20 blueprint ${f}: no trailing space, no tab`);
      }
    }

    // ── option comparator ──
    {
      const live = mod.BUNDLED_TARIFFS["fr-edf-tarif-bleu"];
      const r6 = mod.compareRates(live, 6);
      assert(r6 && r6.kva === 6 && r6.publisher === "CRE" && r6.applicable_from === live.applicable_from && JSON.stringify(Object.keys(r6.options)) === JSON.stringify(["base", "hchp", "tempo"]) &&
        r6.options.base.base === live.options.BASE.by_kva["6"].kwh_eur.BASE && r6.options.hchp.hc === live.options.HCHP.by_kva["6"].kwh_eur.HC &&
        r6.options.tempo.hp_rouge === live.options.TEMPO.by_kva["6"].kwh_eur.HP_ROUGE && r6.options.tempo.subscription_monthly === live.options.TEMPO.by_kva["6"].subscription_eur_month && r6.options.tempo.tempo === undefined,
        `v20 compareRates 6 kVA: the three options, Tempo flattened (${JSON.stringify(r6)})`);
      assert(JSON.stringify(Object.keys(mod.compareRates(live, 18).options)) === JSON.stringify(["hchp", "tempo"]), "v20 compareRates 18 kVA: Base is not published there, the two others remain");
      assert(JSON.stringify(Object.keys(mod.compareRates(live, 3).options)) === JSON.stringify(["base", "hchp"]), "v20 compareRates 3 kVA: no Tempo at 3 kVA");
      assert(mod.compareRates(live, 5) === null && mod.compareRates(live, NaN) === null && mod.compareRates({}, 6) === null && mod.compareRates(null, 6) === null, "v20 compareRates: no exact row -> null (no borrowed price)");
      const rates = { options: {
        base: { base: 0.2, subscription_monthly: 15 },
        hchp: { hc: 0.15, hp: 0.22, subscription_monthly: 15 },
        tempo: { hc_bleu: 0.13, hp_bleu: 0.16, hc_blanc: 0.15, hp_blanc: 0.19, hc_rouge: 0.16, hp_rouge: 0.73, subscription_monthly: 14.6 } } };
      const near = (a, b) => Math.abs(a - b) < 1e-9;
      const tempo = mod.compareOptions({ tariff: "tempo", kwh: { hc_bleu: 100, hp_bleu: 200, hc_blanc: 10, hp_blanc: 20, hc_rouge: 5, hp_rouge: 10 }, days: 73, rates });
      const by = (res, key) => res.options.find((o) => o.key === key);
      assert(tempo && tempo.kwh === 345 && tempo.best === "tempo" && tempo.current === "tempo" && near(tempo.saving, 0) && tempo.skipped.length === 0 &&
        JSON.stringify(tempo.options.map((o) => o.key)) === JSON.stringify(["tempo", "hchp", "base"]) &&
        near(by(tempo, "tempo").energy, 58.4) && near(by(tempo, "tempo").subscription, 35.04) && near(by(tempo, "tempo").total, 93.44) && by(tempo, "tempo").basis === "meter" &&
        near(by(tempo, "hchp").energy, 67.85) && near(by(tempo, "hchp").subscription, 36) && by(tempo, "hchp").basis === "tempo_hours" && near(by(tempo, "hchp").diff, 103.85 - 93.44) &&
        near(by(tempo, "base").total, 105) && near(by(tempo, "base").diff, 105 - 93.44),
        `v20 compareOptions (Tempo meter): three options from the six indexes (${JSON.stringify(tempo)})`);
      // a Tempo meter with many red peak hours: another option wins, the saving says by how much
      const red = mod.compareOptions({ tariff: "tempo", kwh: { hc_bleu: 10, hp_bleu: 10, hp_rouge: 100 }, days: 30, rates });
      assert(red.best === "base" && red.saving > 0 && near(red.saving, by(red, "tempo").total - by(red, "base").total) && by(red, "base").diff < 0, `v20 compareOptions: a costly Tempo period names the cheaper option (${JSON.stringify(red)})`);
      const hchp = mod.compareOptions({ tariff: "hchp", kwh: { hc: 100, hp: 100 }, days: 365, rates });
      assert(hchp && JSON.stringify(hchp.options.map((o) => o.key)) === JSON.stringify(["hchp", "base"]) && by(hchp, "hchp").basis === "meter" && near(by(hchp, "hchp").total, 37 + 180) && near(by(hchp, "base").total, 40 + 180) &&
        JSON.stringify(hchp.skipped) === JSON.stringify([{ key: "tempo", reason: "colours" }]), `v20 compareOptions (HC/HP meter): exact against Base, Tempo not simulated (${JSON.stringify(hchp)})`);
      const base = mod.compareOptions({ tariff: "base", kwh: { base: 200 }, days: 365, rates, offPeakShare: 0.4 });
      assert(base && by(base, "hchp").basis === "estimate" && near(by(base, "hchp").energy, 80 * 0.15 + 120 * 0.22) && by(base, "base").basis === "meter" && base.skipped.length === 1,
        `v20 compareOptions (Base meter): off-peak estimated from the hourly share (${JSON.stringify(base)})`);
      assert(mod.compareOptions({ tariff: "base", kwh: { base: 200 }, days: 365, rates }) === null, "v20 compareOptions: a Base meter without hourly data has nothing to compare");
      assert(mod.compareOptions({ tariff: "tempo", kwh: { hc_bleu: 5 }, days: 6, rates }) === null && mod.compareOptions({ tariff: "tempo", kwh: {}, days: 30, rates }) === null &&
        mod.compareOptions({ tariff: "hchp+", kwh: { base: 5 }, days: 30, rates }) === null && mod.compareOptions({ tariff: "tempo", kwh: { hc_bleu: 5 }, days: 30, rates: null }) === null && mod.compareOptions() === null,
        "v20 compareOptions: under 7 days, no energy, unknown tariff or no rates -> null");
      assert(mod.compareOptions({ tariff: "tempo", kwh: { hc_bleu: 5, hp_rouge: 1 }, days: 30, rates: { options: { ...rates.options, tempo: { ...rates.options.tempo, hp_rouge: 0 } } } }) === null,
        "v20 compareOptions: energy on a period without a price -> the current option cannot be priced -> null");
      // off-peak share: 22:00 -> 06:00 in local time, catch-up hours left out
      const h0 = Date.UTC(2026, 11, 1, 23, 0, 0); // 2 Dec 00:00 in Paris
      const hours = Array.from({ length: 48 }, (_, i) => ({ start: h0 + i * 36e5, change: 1 }));
      assert(near(mod.compareOffPeakShare(hours, "Europe/Paris"), 8 / 24), "v20 compareOffPeakShare: 8 hours out of 24");
      assert(near(mod.compareOffPeakShare([...hours, { start: h0 + 60 * 36e5, change: 105 }, { start: h0 + 61 * 36e5, change: -3 }, { start: "x", change: 1 }], "Europe/Paris", 7), 8 / 24), "v20 compareOffPeakShare: a catch-up hour, a negative one and a broken one are left out");
      assert(mod.compareOffPeakShare([], "Europe/Paris") === null && mod.compareOffPeakShare(null) === null, "v20 compareOffPeakShare: no data -> null");
    }

    // ── relays: the recommended use, the user's names, what the history shows ──
    {
      assert(JSON.stringify(mod.RELAY_USES) === JSON.stringify(["water", "heating", "heating2", "cooling", "ev", "storage", null, null]), "v20 RELAY_USES: the CRE default association, 7 and 8 unassigned");
      const names = mod.relayNames({ 1: "  Ballon   du garage ", "5": "Borne", 9: "x", 2: 7, 3: "", 4: "a".repeat(60) });
      assert(names.length === 8 && names[0] === "Ballon du garage" && names[4] === "Borne" && names[1] === null && names[2] === null && names[3].length === 32 && names[7] === null,
        `v20 relayNames: trimmed, 32 characters, 8 slots (${JSON.stringify(names)})`);
      assert(mod.relayNames(null).every((n) => n === null) && mod.relayNames("x").every((n) => n === null) && mod.relayNames(["A", null, "C"])[2] === "C", "v20 relayNames: nothing usable -> 8 nulls; a list works too");
      // 10 winter days in Paris (UTC+1): relay 1 closes 22:00 -> 06:00 with the off-peak label, relay 3 an hour a day at varying times
      const tz = "Europe/Paris";
      const day0 = Date.UTC(2026, 11, 1, 23, 0, 0); // 2 Dec 00:00 in Paris
      const rows = [];
      const periods = [];
      for (let d = 0; d < 10; d++) {
        const at = (h, m = 0) => day0 + d * 864e5 + h * 36e5 + m * 6e4;
        rows.push({ t: at(0), v: "1" }, { t: at(6, 0) + 4000, v: "0" }, { t: at(11, d * 23), v: "4" }, { t: at(12, d * 23), v: "0" }, { t: at(22) + 2000, v: "1" });
        periods.push({ t: at(0), v: "HC BLEU" }, { t: at(6), v: "HP BLEU" }, { t: at(22), v: "HC BLEU" });
      }
      const end = day0 + 10 * 864e5;
      const hab = mod.relayHabits(rows, end, tz, periods);
      const r1 = hab.relays[0];
      const r3 = hab.relays[2];
      assert(Math.abs(hab.days - 10) < 0.01 && r1.from.minute === 22 * 60 && !r1.from.approx && r1.to.minute === 6 * 60 && !r1.to.approx && r1.off_peak === true && Math.abs(r1.share - 8 / 24) < 0.01 && r1.closings === 10,
        `v20 relayHabits: relay 1 closes 22:00 -> 06:00 during off-peak hours (${JSON.stringify(r1)})`);
      assert(r3.closings === 10 && r3.from === null && r3.to === null && r3.off_peak === false && Math.abs(r3.share - 1 / 24) < 0.005,
        `v20 relayHabits: relay 3 closes an hour a day at varying times, not off-peak (${JSON.stringify(r3)})`);
      assert(hab.relays[1].closings === 0 && hab.relays[1].share === 0 && hab.relays[7].share === 0, "v20 relayHabits: unused relays stay at zero");
      // unknown stretches are left out, and do not make a transition
      const holes = [{ t: day0, v: "0" }, { t: day0 + 5 * 36e5, v: "unavailable" }, { t: day0 + 9 * 36e5, v: "1" }, { t: day0 + 30 * 36e5, v: "unknown" }, { t: day0 + 31 * 36e5, v: "0" }];
      const hh = mod.relayHabits(holes, day0 + 36 * 36e5, tz);
      assert(Math.abs(hh.days - 31 / 24) < 0.001 && hh.relays[0].closings === 0 && Math.abs(hh.relays[0].share - 21 / 31) < 0.001 && hh.relays[0].from === null && hh.relays[0].off_peak === false,
        `v20 relayHabits: gaps are not counted and hide the transitions (${JSON.stringify(hh.relays[0])}, ${hh.days})`);
      assert(mod.relayHabits([{ t: day0, v: "0" }], day0 + 19 * 36e5, tz) === null && mod.relayHabits([], end, tz) === null && mod.relayHabits(null, end, tz) === null, "v20 relayHabits: under 20 h of history -> null");
      // polled a few minutes late every night: an approximate time, rounded to 5 minutes; midnight is not a break
      const late = [];
      [58, 3, 1, 59, 2].forEach((m, d) => { late.push({ t: day0 + d * 864e5 + (m > 30 ? -1 : 0) * 36e5 + m * 6e4, v: "1" }, { t: day0 + d * 864e5 + 7 * 36e5 + d * 6e4, v: "0" }); });
      const hl = mod.relayHabits([{ t: day0 - 5 * 36e5, v: "0" }, ...late], day0 + 5 * 864e5, tz).relays[0];
      assert(hl.from && hl.from.approx === true && hl.from.minute === 0 && hl.to && hl.to.approx === true && hl.to.minute === 7 * 60, `v20 relayHabits: late polls give an approximate time, across midnight too (${JSON.stringify(hl)})`);
      // always closed
      const always = mod.relayHabits([{ t: day0, v: "255" }], day0 + 3 * 864e5, tz);
      assert(always.relays.every((r) => r.share === 1 && r.closings === 0 && r.from === null), "v20 relayHabits: closed all along -> share 1, no transition");
    }

    // ── the grid names who published it ──
    {
      assert(mod.gridPublisher({ publisher: "CRE" }) === "CRE" && mod.gridPublisher({ publisher: " data.gouv.fr " }) === "data.gouv.fr" && mod.gridPublisher({}) === null &&
        mod.gridPublisher({ publisher: "CRE](http://x) [" }) === null && mod.gridPublisher({ publisher: "{{ 1 }}" }) === null && mod.gridPublisher({ publisher: 7 }) === null && mod.gridPublisher(null) === null,
        "v20 gridPublisher: a short plain name, or nothing");
      const live = mod.BUNDLED_TARIFFS["fr-edf-tarif-bleu"];
      assert(mod.validateGrid(live) && mod.gridPublisher(live) === "CRE" && /^https:\/\/www\.data\.gouv\.fr\//.test(live.source_url), "v20 bundled grid: valid, published by the CRE");
      const res = (grid) => mod.resolvePrices({ tariff: "tempo", prefKVA: 6, options: { supplier: "edf_trv" }, pricesValid: false }, { grid: { json: grid, origin: "fetch" } });
      const cre = res(live);
      assert(cre.source === "grid" && cre.grid_meta.publisher === "CRE" && cre.prices.subscription_monthly > 0 && cre.prices.tempo.hp_rouge > cre.prices.tempo.hp_bleu,
        `v20 resolvePrices: the CRE grid prices a Tempo 6 kVA contract (${JSON.stringify(cre.grid_meta)})`);
      const b18 = mod.resolvePrices({ tariff: "base", prefKVA: 18, options: { supplier: "edf_trv" }, pricesValid: false }, { grid: { json: live, origin: "fetch" } });
      assert(b18.prices === null && b18.reason === "grid_no_prices", `v20 resolvePrices: Base 18 kVA is not in the CRE data, so no price is guessed (${b18.reason})`);
    }

    // ── a silent meter shows "—", never "unavailable", "0 VA" or "0 %" (audit E7) ──
    {
      const realS = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-real.json"), "utf8"));
      const genS = await generateAll({ ...realS, config: { ...(realS.config ?? {}), own_cards: true } });
      const txt = JSON.stringify([...genS.viewConfigs.values()]);
      assert(!/[^(]\{\{ states\('sensor\.[a-z0-9_]+'\) \}\}( kVA| kWh)/.test(txt) && !txt.includes("n°{{ states("),
        "v20 silent meter: no raw state printed with a unit or after n°");
      assert(txt.includes("if v not in ['unavailable', 'unknown', 'none', ''] else '—'"), "v20 silent meter: raw states go through the dash guard");
    }

    // ── the strategy emits its own cards by default ──
    const real = JSON.parse(readFileSync(join(fixturesDir, "mono-tempo-real.json"), "utf8"));
    const gen = await generateAll({ ...real, config: { ...(real.config ?? {}), own_cards: true } });
    const ov = collectCards(gen.viewConfigs.get("apercu"));
    const hero = ov.find((c) => c.type === "custom:zlinky-hero-card");
    assert(hero && sectionsOf(gen.viewConfigs.get("apercu")).some((s) => s.column_span === 3 && s.cards[0] === hero),
      "v20 overview: the hero card opens the view on the full width");
    assert(!ov.some((c) => c.type === "gauge" || c.type === "custom:mini-graph-card"), "v20 overview: the hero replaces the gauge and the 24 h mini-graph");
    assert(hero.power === `${P}sinsts` && hero.pref_va === 6000 && hero.tariff === "tempo" && hero.period === `${P}current_price`,
      `v20 hero config: power / contract / tariff / period (${JSON.stringify(hero)})`);
    assert(JSON.stringify(Object.keys(hero.indexes)) === JSON.stringify(["hc_bleu", "hp_bleu", "hc_blanc", "hp_blanc", "hc_rouge", "hp_rouge"]) &&
      hero.indexes.hc_bleu === `${P}easf01` && hero.indexes.hp_rouge === `${P}easf06`, "v20 hero config: Tempo keys map to EASF01..06 in order");
    assert(hero.prices.hc_bleu === 0.1296 && hero.prices.hp_rouge === 0.7562 && !("subscription_monthly" in hero.prices), "v20 hero config: the user's own prices, per kWh only");
    const refs = [hero.power, hero.period, ...Object.values(hero.indexes), ...Object.values(hero.tempo ?? {})];
    assert(refs.every((eid) => gen.hass.states[eid]), `v20 hero config: every entity exists (${refs.filter((eid) => !gen.hass.states[eid])})`);
    const en = collectCards(gen.viewConfigs.get("energie")).find((c) => c.type === "custom:zlinky-energy-card");
    assert(en && en.total_index === `${P}east` && en.subscription_monthly === 12.86 && JSON.stringify(en.indexes) === JSON.stringify(hero.indexes),
      `v20 energy view: energy card with the same indexes, the total index and the standing charge (${JSON.stringify(en)})`);
    const mc = collectCards(gen.viewConfigs.get("compteur")).find((c) => c.type === "custom:zlinky-meter-card");
    assert(mc && mc.stge === `${P}status_register` && mc.relais === `${P}relais` && mc.period === `${P}current_price` && gen.hass.states[mc.stge] && gen.hass.states[mc.relais],
      `v20 details view: meter card on the status register and the relays (${JSON.stringify(mc)})`);
    assert(hero.stge === `${P}status_register`, "v20 hero config: a Tempo meter also hands its status register to the hero");
    assert(mc.relay_names === undefined, "v20 meter card: no relay_names unless the user gives some");
    assert((mc.tempo_tomorrow ?? null) === ((hero.tempo && hero.tempo.tomorrow) ?? null), `v20 meter card: the same RTE "tomorrow" entity as the hero, when there is one (${mc.tempo_tomorrow})`);
    {
      const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      assert(eq(mod.meterTomorrow("blanc", "Rouge"), { color: "blanc", source: "meter" }) && eq(mod.meterTomorrow(null, " Bleu "), { color: "bleu", source: "rte" }) &&
        eq(mod.meterTomorrow(null, "unknown"), { color: null, source: null }) && eq(mod.meterTomorrow(undefined, null), { color: null, source: null }) && eq(mod.meterTomorrow(null, 3), { color: null, source: null }),
        "v20 meterTomorrow: the meter first, RTE while the meter has nothing, else nothing");
    }
    const ic = ov.find((c) => c.type === "custom:zlinky-insights-card");
    assert(ic && ic.load === `${P}ccasn` && ic.peak_prev === `${P}smaxsn_1` && ic.peak_today === `${P}smaxsn` && ic.pref_va === hero.pref_va && ic.tariff === "tempo" && ic.voltage && gen.hass.states[ic.voltage],
      `v20 overview: insights card on the load curve, the peaks and the voltage (${JSON.stringify(ic)})`);
    {
      const cc = collectCards(gen.viewConfigs.get("energie")).find((c) => c.type === "custom:zlinky-compare-card");
      const secs = gen.viewConfigs.get("energie").sections;
      assert(cc && cc.tariff === "tempo" && JSON.stringify(cc.indexes) === JSON.stringify(hero.indexes) && cc.rates && cc.rates.kva === 6 && cc.rates.options.tempo && cc.rates.options.base && cc.rates.options.hchp && cc.pref_va === 6000,
        `v20 energy view: compare card on the same indexes, with the three regulated options (${JSON.stringify(cc)})`);
      assert(secs[0].cards[0].type === "custom:zlinky-energy-card" && secs[1].column_span === 3 && secs[1].cards[0] === cc, "v20 energy view: the compare card comes right under the energy card, on the full width");
      assert(gen.hass.states[Object.values(cc.indexes)[0]], "v20 compare card: indexes are real entities");
    }
    for (const tag of ["zlinky-hero-card", "zlinky-energy-card", "zlinky-meter-card", "zlinky-insights-card", "zlinky-power-card", "zlinky-compare-card"]) assert(mod.OWN_CARD_TAGS.includes(tag), `v20: ${tag} listed in OWN_CARD_TAGS`);
    // legacy path untouched
    const old = await generateAll({ ...real, config: { ...(real.config ?? {}), own_cards: false } });
    assert(!collectCards([...old.viewConfigs.values()]).some((c) => c.type.startsWith("custom:zlinky-")), "v20: own_cards false emits none of the new cards");
    // every tariff shape gets a coherent config
    const tri = JSON.parse(readFileSync(join(fixturesDir, "tri-hchp-synthetic.json"), "utf8"));
    const genTri = await generateAll({ ...tri, config: { ...(tri.config ?? {}), own_cards: true } });
    const heroTri = collectCards(genTri.viewConfigs.get("apercu")).find((c) => c.type === "custom:zlinky-hero-card");
    assert(heroTri && heroTri.pref_va === 9000 && JSON.stringify(Object.keys(heroTri.indexes)) === JSON.stringify(["hc", "hp"]),
      `v20 hero config (three-phase HC/HP): total power, hc/hp indexes (${JSON.stringify(heroTri)})`);
    const base = JSON.parse(readFileSync(join(fixturesDir, "mono-base-synthetic.json"), "utf8"));
    const genBase = await generateAll({ ...base, config: { ...(base.config ?? {}), own_cards: true } });
    const heroBase = collectCards(genBase.viewConfigs.get(genBase.dash.views[0].path)).find((c) => c.type === "custom:zlinky-hero-card");
    assert(heroBase && JSON.stringify(Object.keys(heroBase.indexes)) === JSON.stringify(["base"]) && !heroBase.tempo, "v20 hero config (BASE): one index, no Tempo block");

    // ── power card: the Puissance view opens on it ──
    {
      const powSecs = sectionsOf(gen.viewConfigs.get("puissance"));
      const powCards = collectCards(gen.viewConfigs.get("puissance"));
      const pc = powCards.find((c) => c.type === "custom:zlinky-power-card");
      assert(pc && pc.power === hero.power && pc.load === `${P}ccasn` && pc.peak_today === `${P}smaxsn` && pc.peak_prev === `${P}smaxsn_1` && pc.pref_va === hero.pref_va && gen.hass.states[pc.voltage] && gen.hass.states[pc.current],
        `v20 power view: power card on SINSTS, CCASN, both peaks, voltage and current (${JSON.stringify(pc)})`);
      assert(powSecs[0].column_span === 3 && powSecs[0].cards[0] === pc && powSecs[0].cards[1].type === "markdown" && powSecs[0].cards.length === 2,
        "v20 power view: the power card opens the view on the full width, with its caption");
      assert(powSecs[1].column_span === 3 && powSecs[1].cards[0].type === "custom:zlinky-insights-card" && powSecs[2].cards[0].type === "heading",
        "v20 power view: then the insights, then the headed sections");
      assert(!powCards.some((c) => c.name === "Conso live (6 h)"), "v20 power view (single-phase): the 6 h Conso live graph gives way to the power card");
      assert(powSecs.some((sec) => sec.column_span === 3 && sec.cards.length === 1 && sec.cards[0].type === "custom:zlinky-insights-card"), "v20 power view: the insights card on the full width");
      const triCards = collectCards(genTri.viewConfigs.get("puissance"));
      const pcTri = triCards.find((c) => c.type === "custom:zlinky-power-card");
      assert(pcTri && !pcTri.voltage && !pcTri.current && triCards.some((c) => c.type === "custom:mini-graph-card" && /Conso live/.test(c.name || "")),
        `v20 power view (three-phase): total power card, no single voltage, per-phase Conso live kept (${JSON.stringify(pcTri)})`);

      // ── three-phase: the meter's peaks are per phase (SMAXSN1 is phase 1), the contract is on the total ──
      {
        const triSum = "sensor.linky_tri_total_apparent_power";
        const isInsights = (c) => c.type === "custom:zlinky-insights-card";
        assert(pcTri.peak_stats === triSum && !pcTri.peak_today && !pcTri.peak_prev,
          `three-phase power card: peaks of the total from statistics, never the phase-1 peaks (${JSON.stringify(pcTri)})`);
        const icTri = collectCards(genTri.viewConfigs.get("apercu")).find(isInsights);
        assert(icTri && icTri.peak_stats === triSum && !icTri.peak_today && !icTri.peak_prev && !icTri.producer &&
          JSON.stringify(icTri.voltage_phases) === JSON.stringify(["sensor.linky_tri_average_rms_voltage_measure_period_ph_b", "sensor.linky_tri_average_rms_voltage_meas_period_ph_c"]),
          `three-phase insights: total peak from statistics, the three voltages (${JSON.stringify(icTri)})`);
        const icMono = collectCards(gen.viewConfigs.get("apercu")).find(isInsights);
        assert(icMono && icMono.peak_today === `${P}smaxsn` && icMono.peak_prev === `${P}smaxsn_1` && !icMono.peak_stats && !icMono.voltage_phases && !icMono.producer && !hero.injected,
          `single-phase insights: the meter's own peaks, one voltage, no producer flag (${JSON.stringify(icMono)})`);
        const H = 3600e3;
        const D0 = Date.UTC(2026, 11, 17);
        const dm = mod.dailyMaxFromStats([{ start: D0 + 2 * H, max: 4100 }, { start: D0 + 5 * H, max: 5200 }, { start: D0 + 26 * H, max: 3900 },
          { start: D0 + 30 * H, max: "unknown" }, { start: D0 + 50 * H, max: 0 }, { start: "x", max: 9000 }, null], "UTC");
        assert(JSON.stringify(dm) === JSON.stringify([{ start: D0, max: 5200 }, { start: D0 + 24 * H, max: 3900 }]) && mod.dailyMaxFromStats(null, "UTC").length === 0,
          `dailyMaxFromStats: one maximum per day, oldest first, unreadable rows ignored (${JSON.stringify(dm)})`);
        const dmParis = mod.dailyMaxFromStats([{ start: D0 + 22 * H, max: 3000 }, { start: D0 + 23 * H, max: 7000 }], "Europe/Paris");
        assert(dmParis.length === 2 && dmParis[1].start === D0 + 23 * H && dmParis[1].max === 7000, `dailyMaxFromStats: days are cut at the local midnight (${JSON.stringify(dmParis)})`);
        // 9 kVA three-phase: phase 1 peaks at 4 200 VA, the total at 8 100 VA — only the total tells the contract is tight
        assert(mod.peakAdvice([4200, 4100, 4000, 4200, 4100, 4000, 4200], 9000, "hchp").verdict === "lower" &&
          mod.peakAdvice(mod.dailyMaxFromStats([0, 1, 2, 3, 4, 5, 6].map((d) => ({ start: D0 + d * 24 * H, max: 8100 - 100 * d })), "UTC").map((x) => x.max), 9000, "hchp").verdict === "tight",
          "three-phase: the phase-1 peak would wrongly suggest a smaller contract, the total peak says tight");

        // ── the readings catch brief spikes the meter does not keep whole: the total is held under the sum of the three per-phase peaks ──
        const T = "sensor.linky_tri_";
        const today3 = [`${T}active_power_max`, `${T}active_power_max_ph_b`, `${T}active_power_max_ph_c`];
        const prev3 = [`${T}drawn_v_a_max_n1`, `${T}drawn_v_a_max_n1_p2`, `${T}drawn_v_a_max_n1_p3`];
        for (const [name, c] of [["power", pcTri], ["insights", icTri]]) {
          assert(JSON.stringify(c.peak_phases_today) === JSON.stringify(today3) && JSON.stringify(c.peak_phases_prev) === JSON.stringify(prev3),
            `three-phase ${name} card: the three per-phase peaks, today's and yesterday's (${JSON.stringify([c.peak_phases_today, c.peak_phases_prev])})`);
        }
        const pcMono = collectCards(gen.viewConfigs.get("puissance")).find((c) => c.type === "custom:zlinky-power-card");
        assert(pcMono && !pcMono.peak_phases_today && !pcMono.peak_phases_prev && !icMono.peak_phases_today && !icMono.peak_phases_prev,
          "single-phase cards: no per-phase peaks");
        assert(mod.capTotalPeak(3404, [1200, 900, 480]) === 2580 && mod.capTotalPeak("3404", ["1200", "900", "480"]) === 2580,
          "capTotalPeak: a spike above the sum of the three per-phase peaks is brought down to it");
        assert(mod.capTotalPeak(2000, [1200, 900, 480]) === 2000 && mod.capTotalPeak(2000, [2000, 0, 0]) === 2000,
          "capTotalPeak: a total under the sum is kept, an idle phase counts for zero");
        assert(mod.capTotalPeak(3404, [1200, "unavailable", 480]) === 3404 && mod.capTotalPeak(3404, null) === 3404 && mod.capTotalPeak(3404, [1200, 900]) === 3404 &&
          mod.capTotalPeak(3404, [0, 0, 0]) === 3404 && mod.capTotalPeak(null, [1200, 900, 480]) === null && mod.capTotalPeak("unknown", [1200, 900, 480]) === null,
          "capTotalPeak: without the three peaks the reading is left alone; no reading, no value");
        const S = (ms) => ms / 1000;
        const byDay = mod.phasePeaksByDay([
          [{ s: "3000", lu: S(D0 + 1 * H) }, { s: "3100", lu: S(D0 + 25 * H) }, { s: "unavailable", lu: S(D0 + 30 * H) }, { s: "3100", lu: S(D0 + 31 * H) }, { s: "2900", lu: S(D0 + 49 * H) }],
          [{ s: "2000", lu: S(D0 + 1 * H) }, { s: "2100", lu: S(D0 + 25 * H) }, { s: "0", lu: S(D0 + 49 * H) }],
          [{ s: "1000", lu: S(D0 + 1 * H) }, { s: "1100", lu: S(D0 + 25 * H) }],
        ], "UTC");
        assert(JSON.stringify([...byDay]) === JSON.stringify([[D0 - 24 * H, [3000, 2000, 1000]], [D0, [3100, 2100, 1100]]]) &&
          mod.phasePeaksByDay(null, "UTC").size === 0 && mod.phasePeaksByDay([[], []], "UTC").size === 0,
          `phasePeaksByDay: the value seen on a day is the peak of the day before; a day needs its three phases (${JSON.stringify([...byDay])})`);
        const paris = mod.phasePeaksByDay([0, 1, 2].map((i) => [{ s: String(1000 + i), lu: S(D0 + 23 * H + 60e3) }]), "Europe/Paris");
        assert(paris.size === 1 && paris.has(D0 - H), `phasePeaksByDay: days are cut at the local midnight (${JSON.stringify([...paris])})`);
        // 9 kVA: the readings peaked at 8 100 VA for an instant, the three phases at 6 900 VA added up — the contract is not tight
        const rawDays = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ start: D0 + d * 24 * H, max: 8100 - 100 * d }));
        const cappedDays = rawDays.map((p) => mod.capTotalPeak(p.max, [2500, 2300, 2100]));
        assert(mod.peakAdvice(rawDays.map((p) => p.max), 9000, "hchp").verdict === "tight" && mod.peakAdvice(cappedDays, 9000, "hchp").verdict === "ok" && Math.max(...cappedDays) === 6900,
          "three-phase: brief spikes alone no longer make the contract look tight");
        for (const lang of ["fr", "en"]) {
          for (const k of ["p_peak_note_meter", "p_peak_note_total", "p_peak_note_total_capped", "i_fit_total_capped"]) {
            assert(typeof mod.HERO_I18N[lang][k] === "string" && mod.HERO_I18N[lang][k].length > 20, `i18n ${lang}: ${k}`);
          }
        }

        // ── no statistics for the apparent power (no state class): the peaks of the total come from its history ──
        const dmh = mod.dailyMaxFromHistory([{ s: "4100", lu: S(D0 + 2 * H) }, { s: "5200", lu: S(D0 + 5 * H) }, { s: "unavailable", lu: S(D0 + 6 * H) },
          { s: "3900", lu: S(D0 + 26 * H) }, { s: "0", lu: S(D0 + 50 * H) }], "UTC");
        assert(JSON.stringify(dmh) === JSON.stringify([{ start: D0, max: 5200 }, { start: D0 + 24 * H, max: 3900 }]) && mod.dailyMaxFromHistory(null, "UTC").length === 0,
          `dailyMaxFromHistory: one maximum per day from history rows (${JSON.stringify(dmh)})`);

        // ── phases card: the balance of the three phases ──
        const dTri = genTri.dash.views[0].strategy.discovery;
        const phView = collectCards(genTri.viewConfigs.get("phases"));
        const phc = phView.find((c) => c.type === "custom:zlinky-phases-card");
        assert(phc && phView.filter((c) => /^custom:/.test(c.type || ""))[0] === phc && phc.powers.length === 3 && JSON.stringify(phc.powers) === JSON.stringify(dTri.phasePowerEntities) &&
          JSON.stringify(phc.currents) === JSON.stringify([`${T}rms_current`, `${T}rms_current_ph_b`, `${T}rms_current_ph_c`]) &&
          JSON.stringify(phc.voltages) === JSON.stringify([`${T}rms_voltage`, `${T}rms_voltage_ph_b`, `${T}rms_voltage_ph_c`]) &&
          JSON.stringify(phc.peaks_today) === JSON.stringify(today3) && JSON.stringify(phc.peaks_prev) === JSON.stringify(prev3) && phc.pref_va === dTri.prefVA,
          `three-phase: the phases view opens with the phases card (${JSON.stringify(phc)})`);
        assert(!gen.viewConfigs.get("phases") && mod.phasesCardConfig({ discovery: { ...dTri, isTri: false }, lang: "fr" }) === null &&
          mod.phasesCardConfig({ discovery: { ...dTri, phasePowerEntities: dTri.phasePowerEntities.slice(0, 2) }, lang: "fr" }) === null,
          "phases card: none on a single-phase meter or without the three per-phase powers");
        const even = mod.phaseBalance([1000, 1000, 1000]);
        const one = mod.phaseBalance([3000, 0, 0]);
        const mid = mod.phaseBalance(["1920", "980", "580"]);
        assert(even.score === 100 && even.skew === 0 && one.score === 0 && one.top === 0 && mid.top === 0 && mid.low === 2 && mid.total === 3480 &&
          Math.round(100 * mid.shares[0]) === 55 && mid.score === 67,
          `phaseBalance: 100 when each phase carries a third, 0 when one carries everything (${JSON.stringify([even, one, mid])})`);
        assert(mod.phaseBalance([1, 2]) === null && mod.phaseBalance([0, 0, 0]) === null && mod.phaseBalance(["unavailable", 1, 2]) === null &&
          mod.phaseBalance([-5, 1, 2]) === null && mod.phaseBalance(null) === null, "phaseBalance: needs three readings and some load");
        assert(mod.phaseVerdict(mod.phaseBalance([1600, 1400, 0])) === "ok" && mod.phaseVerdict(mod.phaseBalance([2100, 600, 300])) === "uneven" &&
          mod.phaseVerdict(mod.phaseBalance([2200, 500, 300])) === "skewed" && mod.phaseVerdict(null) === null,
          "phaseVerdict: ok up to 53 % on one phase, uneven up to 70 %, skewed beyond");
        const pm = mod.phaseMeans([
          [{ s: "1000", lu: S(D0) }, { s: "3000", lu: S(D0 + 12 * H) }],
          [{ s: "500", lu: S(D0) }],
          [{ s: "200", lu: S(D0) }, { s: "unavailable", lu: S(D0 + 6 * H) }, { s: "400", lu: S(D0 + 12 * H) }],
        ], D0, D0 + 24 * H);
        assert(pm && pm.means[0] === 2000 && pm.means[1] === 500 && Math.round(pm.means[2]) === 333 && pm.hours === 18,
          `phaseMeans: time-weighted, a steady phase stands until the next row, "unavailable" is a gap (${JSON.stringify(pm)})`);
        assert(mod.phaseMeans([[{ s: "1", lu: S(D0) }], [], [{ s: "1", lu: S(D0) }]], D0, D0 + H) === null && mod.phaseMeans(null, D0, D0 + H) === null,
          "phaseMeans: null when a phase was never read");
        const adv = mod.phaseAdvice({ means: [1920, 980, 580], hours: 168, peaks: [2480, 2210, 1930], days: 9, prefVA: 12000 });
        assert(adv.length === 2 && adv[0].kind === "balance" && adv[0].verdict === "uneven" && adv[0].level === "none" && adv[0].top === 0 && adv[0].low === 2 &&
          adv[0].move === 650 && JSON.stringify(adv[0].shares) === "[55,28,17]" &&
          adv[1].kind === "headroom" && adv[1].level === "good" && adv[1].phase === 0 && adv[1].pct === 62 && adv[1].third === 4000 && adv[1].days === 9,
          `phaseAdvice: uneven but far from a third of the contract is information, not a warning (${JSON.stringify(adv)})`);
        const bad = mod.phaseAdvice({ means: [2650, 520, 310], hours: 168, peaks: [3920, 2210, 1930], days: 9, prefVA: 12000 });
        assert(bad[0].verdict === "skewed" && bad[0].level === "warn" && bad[1].level === "warn" && bad[1].pct === 98,
          `phaseAdvice: one phase carrying most of the load and peaking near its share is a warning (${JSON.stringify(bad)})`);
        const fine = mod.phaseAdvice({ means: [1150, 1240, 1090], hours: 168, peaks: [1500, 1600, 1400], days: 9, prefVA: 12000 });
        assert(fine[0].verdict === "ok" && fine[0].level === "good" && fine[0].move === null && fine[1].level === "good", "phaseAdvice: balanced phases");
        assert(mod.phaseAdvice({ means: [1920, 980, 580], hours: 3, peaks: [2480, 2210, 1930], prefVA: 12000 }).every((a) => a.kind !== "balance") &&
          mod.phaseAdvice({ means: [1920, 980, 580], hours: 168, peaks: [2480, 2210, 1930] }).every((a) => a.kind !== "headroom") &&
          mod.phaseAdvice({ means: [1920, 980, 580], hours: 168, peaks: [2480, "unavailable", 1930], prefVA: 12000 }).length === 1 && mod.phaseAdvice().length === 0,
          "phaseAdvice: no balance on a few hours, no headroom without the contract or the three peaks");
        const vars = (txt) => (txt.match(/\{[a-z0-9]+\}/g) || []).sort().join();
        const phKeys = Object.keys(mod.HERO_I18N.fr).filter((k) => k.startsWith("ph_"));
        assert(phKeys.length >= 25 && phKeys.every((k) => typeof mod.HERO_I18N.en[k] === "string" && vars(mod.HERO_I18N.en[k]) === vars(mod.HERO_I18N.fr[k])),
          `i18n: every phases text exists in both languages with the same variables (${phKeys.filter((k) => !mod.HERO_I18N.en[k] || vars(mod.HERO_I18N.en[k]) !== vars(mod.HERO_I18N.fr[k]))})`);
      }

      // ── producer: injection is shown, the standby load is read at night, the comparison says what it leaves out ──
      {
        const prodFx = JSON.parse(readFileSync(join(fixturesDir, "tri-hchp-synthetic.json"), "utf8"));
        for (const [prop, state, unit] of [["injected_v_a", "1200", "VA"], ["current_summ_received", "345.6", "kWh"]]) {
          prodFx.entity_registry.push({ ...prodFx.entity_registry[0], entity_id: `sensor.linky_tri_${prop}`, unique_id: `0x00158d0001111111_${prop}_zigbee2mqtt`, original_name: prop });
          prodFx.states[`sensor.linky_tri_${prop}`] = { state, attributes: { unit_of_measurement: unit } };
        }
        const genProd = await generateAll({ ...prodFx, config: { ...(prodFx.config ?? {}), own_cards: true } });
        const all = collectCards([...genProd.viewConfigs.values()]);
        const of = (tag) => all.find((c) => c.type === `custom:zlinky-${tag}-card`);
        assert(genProd.dash.views[0].strategy.discovery.isProducer === true && of("hero").injected === "sensor.linky_tri_injected_v_a" && of("insights").producer === true,
          `producer: the hero card knows the injected power, the insights card reads the standby load at night (${JSON.stringify(of("hero"))})`);
        assert(!of("compare") || of("compare").producer === true, "producer: the comparison says it only counts what is drawn from the grid");
        assert(!heroTri.injected && !collectCards([...genTri.viewConfigs.values()]).some((c) => c.producer), "consumer: no producer flag anywhere");
        // a sunny home: nothing drawn around noon, a little while the panels cover most of the load, 350 W at night
        const rows = [];
        const D0 = Date.UTC(2026, 5, 1);
        for (let d = 0; d < 10; d++) {
          for (let h = 0; h < 24; h++) {
            const v = h < 5 ? 350 + ((h + d) % 3) : h < 8 ? 500 : h < 11 || h > 13 && h < 17 ? 30 : h < 17 ? 0 : 900;
            rows.push({ start: D0 + (d * 24 + h) * 3600e3, mean: d === 4 && h < 5 ? 512 : v });
          }
        }
        const night = mod.standbyLoad(rows, "UTC", { night: true });
        const naive = mod.standbyLoad(rows, "UTC");
        assert(night && night.watts >= 350 && night.watts <= 352 && night.days === 9 && naive && naive.watts < 100,
          `producer standby: read between 00:00 and 05:00 (${JSON.stringify(night)}), where the whole day would say ${JSON.stringify(naive)}; a night frozen at one value is left out`);
        assert(mod.standbyLoad(rows.filter((r) => (r.start - D0) % 864e5 >= 3 * 3600e3), "UTC", { night: true }) === null, "producer standby: needs four night hours a day");
        for (const lang of ["fr", "en"]) {
          for (const k of ["injecting", "i_standby_night", "i_standby_night_detail", "i_fit_total", "i_volt_phases", "c_note_producer"]) {
            const txt = mod.HERO_I18N[lang][k];
            assert(typeof txt === "string" && txt.length > 10 && (txt.match(/\{(\w+)\}/g) || []).every((v) => ["{va}", "{w}", "{days}"].includes(v)), `i18n ${lang}: ${k} exists and only uses the variables it is given`);
          }
        }
      }
      assert(!collectCards(old.viewConfigs.get("puissance")).some((c) => c.type === "custom:zlinky-power-card") && collectCards(old.viewConfigs.get("puissance")).some((c) => c.name === "Conso live (6 h)"),
        "v20 power view: own_cards false keeps the v1 view");
      const M = 60e3;
      const T = Date.UTC(2026, 11, 19, 12, 0, 10);
      const rowsW = [0, 30, 60, 90, 300, 330].map((m, i) => ({ s: String([400, 500, 450, "unavailable", 800, 700][i]), lu: (T + m * M) / 1000 }));
      const st = mod.powerSteps(rowsW, T + 15 * M, T + 400 * M);
      assert(JSON.stringify(st) === JSON.stringify([{ t0: T + 15 * M, t1: T + 30 * M, v: 500 }, { t0: T + 30 * M, t1: T + 60 * M, v: 450 }, { t0: T + 300 * M, t1: T + 330 * M, v: 700 }]),
        `v20 powerSteps: a value covers the period that ends with it; unreadable rows and long silences leave a hole (${JSON.stringify(st)})`);
      assert(mod.powerStepAt(st, T + 45 * M) === 450 && mod.powerStepAt(st, T + 120 * M) === null && mod.powerStepAt(st, T + 30 * M) === 450 && mod.powerStepAt(null, T) === null,
        "v20 powerStepAt: the step covering an instant");
      assert(mod.powerSteps([], T, T + M).length === 0 && mod.powerSteps(null, T, T + M).length === 0, "v20 powerSteps: nothing from nothing");
    }
  } catch (err) {
    failures.push(`unhandled error: ${err.stack || err}`);
  }
  if (failures.length) {
    failedFixtures++;
    console.error(`FAIL unit-tests-v20 (${failures.length}/${checks} assertions failed)`);
    for (const f of failures) console.error(`   - ${f}`);
  } else {
    console.log(`PASS unit-tests-v20 (${checks} assertions)`);
  }
}

if (failedFixtures) {
  console.error(`\n${failedFixtures} fixture(s) failed`);
  process.exit(1);
} else {
  console.log(`\nAll ${order.length} fixtures green`);
}
