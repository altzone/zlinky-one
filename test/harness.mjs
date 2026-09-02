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
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
    async callWS(msg) {
      if (msg.type === "config/device_registry/list") return fixture.devices;
      if (msg.type === "config/entity_registry/list") return fixture.entity_registry;
      if (msg.type === "config/area_registry/list") return [];
      throw new Error(`unexpected callWS: ${msg.type}`);
    },
  };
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
  const hass = makeHass(fixture);
  // dep_wait_ms: 50 keeps the run fast when a dep is absent (the shim's
  // whenDefined never resolves, so absent deps otherwise cost the full
  // 2500 ms bounded wait per fixture); fixtures may still override it.
  const dash = await mod.ZlinkyDashboardStrategy.generate(
    { type: "custom:zlinky", dep_wait_ms: 50, ...(fixture.config ?? {}) }, hass);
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
        customElements.get(card.type.slice("custom:".length)),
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
    assert(big && big.primary.includes("| int(0) }} VA") && big.multiline_secondary === true &&
      big.icon_color.includes("5100") && big.icon_color.includes("3600") &&
      big.color === big.icon_color && big.secondary.includes("6 kVA") && big.secondary.includes("marge"),
      "mono-tempo-real: big-number now-power card missing/wrong (thresholds 3600/5100, share-of-contract secondary)");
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
      peakToday.secondary.includes(`states('${P}smaxsn') | float(0) / 6000`) &&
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
    for (const s of ["La couleur Tempo décide du prix", "depuis minuit", "ce que surveille votre disjoncteur",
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
    assert(headings(pow).join("|") === "En direct|Qualité du réseau|Mes records",
      `mono-tempo-real: power view headings wrong: ${headings(pow).join("|")}`);
    for (const s of ["trait plein", "Charge moyenne 30 min", "ampères", "230 V", "PCOUP pour savoir"]) {
      assert(powJson.includes(s), `mono-tempo-real: power view heading/caption "${s}…" missing`);
    }

    // v1.2 energy view: group headings + tariff-aware captions
    const enJson = JSON.stringify(viewConfigs.get("energie"));
    assert(headings(viewConfigs.get("energie")).join("|") === "Jour par jour|Mois par mois|Le coût",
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
    for (const v of ["0.1296", "0.1609", "0.1486", "0.1894", "0.1568", "0.7562", "12.86"]) {
      assert(prices && prices.content.includes(v), `mono-tempo-real: price ${v} missing from the table`);
    }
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
      /ce que surveille votre disjoncteur/.test(c.content ?? "")),
      "mono-tempo-nodeps: expl.sinsts caption expected under the gauge fallback");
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
    assert(prices && prices.content.includes("0.7562") &&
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
    const cost = collectCards(en).find((c) => c.type === "custom:plotly-graph" && /Coût|cost/i.test(c.title ?? ""));
    assert(cost, "tri-hchp-synthetic: cost card missing despite configured prices");
    const totalTrace = cost.entities[cost.entities.length - 1];
    assert(totalTrace.mode === "text" && JSON.stringify(totalTrace.filters).includes("map_y_numbers") &&
      JSON.stringify(totalTrace.filters).includes("12.86"),
      "tri-hchp-synthetic: cost total trace must sum vars + subscription");

    // fix round 1: hc/hp variant of the prices table (details view), with the
    // current period highlighted from LTARF ('lhc' flag)
    const det = viewConfigs.get("compteur");
    const prices = collectCards(det).find((c) => c.type === "markdown" && /tarifs|prices/i.test(c.title ?? ""));
    assert(prices && prices.content.includes("0.2068") && prices.content.includes("0.27"),
      "tri-hchp-synthetic: prices table must list the HC and HP prices");
    assert(prices && prices.content.includes("lhc") && prices.content.includes("{% if lhc %}") &&
      prices.content.includes("{% if not lhc %}") && prices.content.includes("**⚡"),
      "tri-hchp-synthetic: prices table must highlight HC vs HP from LTARF");
    assert(prices && prices.content.includes("12.86") && !/\| [^|]*12\.86[^|]*\|/.test(prices.content),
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
};

/* ── runner ──────────────────────────────────────────────────────────────── */
const order = ["mono-tempo-real", "tri-hchp-synthetic", "mono-base-synthetic", "mono-tempo-nodeps", "mono-tempo-no-rte", "no-zlinky"];
const available = readdirSync(fixturesDir).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
let failedFixtures = 0;

for (const name of order) {
  if (!available.includes(name)) {
    console.error(`FAIL ${name} — fixture file missing (run: node test/make-fixtures.mjs)`);
    failedFixtures++;
    continue;
  }
  const fixture = JSON.parse(readFileSync(join(fixturesDir, `${name}.json`), "utf8"));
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
    for (const s of ["what your breaker watches", "The Tempo colour sets", "since midnight",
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
    assert(headings(powEn).join("|") === "Live|Grid quality|My records",
      `en-run: power headings wrong: ${headings(powEn).join("|")}`);
    assert(!powJson.includes("Average consumption per half-hour"),
      "en-run: standalone CCASN sparkline must be dropped in mono");
    for (const s of ["Live consumption (6 h)", "Apparent power", "30-min average load", "Two traces over 6 h",
                     "solid line", "amps", "230 V"]) {
      assert(powJson.includes(s), `en-run: power heading/caption "${s}…" missing`);
    }
    const enEn = viewConfigs.get("energie");
    const enJson = JSON.stringify(enEn);
    assert(headings(enEn).join("|") === "Day by day|Month by month|The cost",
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
      trophiesNull.every((c) => !c.secondary.includes("%") && !c.secondary.includes("{%")) &&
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
    assert(hero && hero.name === "Puissance totale (24 h)" && hero.hours_to_show === 24 && hero.points_per_hour === 6 &&
      hero.aggregate_func === "max" && hero.show.fill === "fade" && hero.show.points === "hover" && hero.show.state === true &&
      hero.align_state === "center" && hero.font_size === 120 && hero.min_bound_range === 1500 && hero.line_width === 3 &&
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
      conso.smoothing === true && conso.line_width === 3 && conso.height === 180 && conso.icon === "mdi:pulse" &&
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
      "chip.unknown_all", "chip.relays_none", "chip.relays_closed", "chip.relays_short", "expl.relais"];
    for (const k of ["card.no_fault", "expl.meter_health", "expl.power24", "card.power_24h"]) {
      assert(tFr(k) === k && tEn(k) === k, `v13 #20: orphan key ${k} (dead meter-health / power24 builders) must be gone`);
    }
    assert(!readFileSync(join(here, "..", "dist", "zlinky-dashboard.js"), "utf8").includes("meterHealthJinja"),
      "v13 #20: dead meterHealthJinja must be deleted");
    const sameInBoth = ["trace.phase", "chip.mode_short"]; // "Phase {n}" / "Mode" are legitimately identical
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
    assert(mod.VERSION === "1.3.0" && pkg.version === "1.3.0", "v13 #21: VERSION / package.json must be 1.3.0");
    assert(/^## \[?1\.3\.0/m.test(changelog), "v13 #21: CHANGELOG needs a 1.3.0 block");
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

if (failedFixtures) {
  console.error(`\n${failedFixtures} fixture(s) failed`);
  process.exit(1);
} else {
  console.log(`\nAll ${order.length} fixtures green`);
}
