/**
 * Generates test/fixtures/*.json.
 * The mono-TEMPO fixture is derived from the REAL states dump (ha_states.json,
 * live HA 2026.2.3) so entity_ids, states, attributes and state_class values
 * are exactly what a real z2m ZLinky install produces. Registries are
 * reconstructed per the verified ground truth (zlinky-ground-truth.md):
 * unique_id = "<ieee>_<KEY>_zigbee2mqtt" with mixed label/property KEYs, plus
 * the disabled ZHA twin device (all entities disabled_by=config_entry) whose
 * id sorts BEFORE the z2m device — discovery must skip it.
 *
 * Usage: node test/make-fixtures.mjs [path-to-ha_states.json]
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const fixturesDir = join(here, "fixtures");
mkdirSync(fixturesDir, { recursive: true });

const statesPath =
  process.argv[2] ??
  "/tmp/claude-0/-root/3d4ec9aa-6600-43a8-a279-75e3c1c82941/scratchpad/ha_states.json";

const IEEE = "0x00158d0000c0ffee"; // synthetic (never publish a real IEEE)
const Z2M_DEVICE = "f8afa3980a1b2c3d4e5f60718293a4b5"; // real-format z2m device id
const ZHA_DEVICE = "0aaa1111deadbeef2222333344445555"; // sorts BEFORE the z2m id

// unique_id KEY per entity suffix — mixed label/property casing exactly as
// observed live (ground truth G2): "EAST"/"EASF01" (TIC label, uppercase) vs
// "current_tarif"/"site_id" (z2m property, lowercase).
const UNIQUE_KEYS = {
  sinsts: "SINSTS",
  irms1: "IRMS1",
  urms1: "URMS1",
  umoy1: "UMOY1",
  ccasn: "CCASN",
  ccasn_1: "CCASN-1",
  east: "EAST",
  easf01: "EASF01",
  easf02: "EASF02",
  easf03: "EASF03",
  easf04: "EASF04",
  easf05: "EASF05",
  easf06: "EASF06",
  easd01: "EASD01",
  easd02: "EASD02",
  current_tarif: "current_tarif",
  current_price: "current_price",
  ntarf: "NTARF",
  smaxsn: "SMAXSN",
  smaxsn_1: "SMAXSN-1",
  pref: "PREF",
  pcoup: "PCOUP",
  status_register: "status_register",
  relais: "relais",
  vtic: "VTIC",
  meter_serial_number: "meter_serial_number",
  site_id: "site_id",
  current_date: "current_date",
  message1: "message1",
  message2: "message2",
};

// ---------------------------------------------------------------- mono-tempo-real
const all = JSON.parse(readFileSync(statesPath, "utf8"));
const zlStates = {};
for (const s of all) {
  if (/^sensor\.compteur_electrique_/.test(s.entity_id) && !/_cost$/.test(s.entity_id)) {
    zlStates[s.entity_id] = { state: s.state, attributes: s.attributes ?? {} };
  }
}
if (Object.keys(zlStates).length < 30) {
  throw new Error(`only ${Object.keys(zlStates).length} ZLinky states extracted — wrong dump?`);
}
// Scrub personal identifiers before anything lands in the public repo: the
// PRM (Enedis delivery point) and the meter serial identify a real household.
// Same digit counts as the real values (12 / 14) so format checks stay honest.
const SCRUB = {
  "sensor.compteur_electrique_meter_serial_number": "021234567890",
  "sensor.compteur_electrique_site_id": "01234567890123",
};
for (const [eid, fake] of Object.entries(SCRUB)) {
  if (zlStates[eid]) zlStates[eid] = { ...zlStates[eid], state: fake };
}

const z2mEntities = Object.keys(zlStates).map((eid) => {
  const suffix = eid.replace("sensor.compteur_electrique_", "");
  const key = UNIQUE_KEYS[suffix] ?? suffix;
  return {
    entity_id: eid,
    device_id: Z2M_DEVICE,
    unique_id: `${IEEE}_${key}_zigbee2mqtt`,
    platform: "mqtt",
    disabled_by: null,
    original_name: (zlStates[eid].attributes.friendly_name || "").replace("Compteur electrique ", ""),
  };
});

// Disabled ZHA twin: same physical meter, every entity disabled — must be skipped.
const zhaEntities = ["apparent_power", "rms_voltage", "summation_delivered", "tier1_summ_delivered"].map(
  (p, i) => ({
    entity_id: `sensor.lixee_zlinky_tic_${p}`,
    device_id: ZHA_DEVICE,
    unique_id: `00:15:8d:00:00:c0:ff:ee-1-1794-${i}`,
    platform: "zha",
    disabled_by: "config_entry",
    original_name: p,
  })
);

const devices = [
  {
    id: ZHA_DEVICE,
    manufacturer: "LiXee",
    model: "ZLinky_TIC",
    model_id: null,
    name: "lixee ZLinky_TIC",
    sw_version: null,
  },
  {
    id: Z2M_DEVICE,
    manufacturer: "LiXee",
    model: "Lixee ZLinky",
    model_id: "ZLinky_TIC",
    name: "Compteur electrique",
    sw_version: "4000-0017",
  },
];

// v1.1: the REAL RTE Tempo entities present on the user's HA (hekmon/rtetempo,
// values verified live 2026-08-31). They belong to another integration —
// no device/registry rows needed, ZLinky One discovers them via hass.states.
const st = (state, attributes = {}) => ({ state, attributes });
const rteStates = {
  "sensor.rte_tempo_couleur_actuelle": st("Bleu", { friendly_name: "RTE Tempo Couleur actuelle" }),
  "sensor.rte_tempo_couleur_actuelle_visuel": st("🔵", { friendly_name: "RTE Tempo Couleur actuelle visuel" }),
  "sensor.rte_tempo_prochaine_couleur": st("Bleu", { friendly_name: "RTE Tempo Prochaine couleur" }),
  "sensor.rte_tempo_prochaine_couleur_visuel": st("🔵", { friendly_name: "RTE Tempo Prochaine couleur visuel" }),
  "sensor.rte_tempo_prochaine_couleur_changement": st("2026-09-01T04:00:00+00:00", { device_class: "timestamp" }),
  "binary_sensor.rte_tempo_heures_creuses": st("off", { friendly_name: "RTE Tempo Heures creuses" }),
  "sensor.rte_tempo_heures_creuses_changement": st("2026-08-31T20:00:00+00:00", { device_class: "timestamp" }),
  "sensor.rte_tempo_cycle_jours_restants_bleu": st("-1"),
  "sensor.rte_tempo_cycle_jours_restants_blanc": st("0"),
  "sensor.rte_tempo_cycle_jours_restants_rouge": st("0"),
  "sensor.rte_tempo_cycle_jours_deja_places_bleu": st("301"),
  "sensor.rte_tempo_cycle_jours_deja_places_blanc": st("43"),
  "sensor.rte_tempo_cycle_jours_deja_places_rouge": st("22"),
  "sensor.rte_tempo_cycle_prochaine_reinitialisation": st("2026-09-01T04:00:00+00:00", { device_class: "timestamp" }),
  "calendar.rte_tempo_calendrier": st("on", { friendly_name: "RTE Tempo Calendrier" }),
};

// EDF Tempo 6 kVA price sheet (all 6 kWh prices + monthly subscription).
const TEMPO_PRICES = {
  tempo: {
    hc_bleu: 0.1296, hp_bleu: 0.1609,
    hc_blanc: 0.1486, hp_blanc: 0.1894,
    hc_rouge: 0.1568, hp_rouge: 0.7562,
  },
  subscription_monthly: 12.86,
};

const monoTempoReal = {
  description:
    "Derived from the real HA states dump (mono, TIC standard, TEMPO, PREF 6 kVA) + the real-world disabled ZHA twin device " +
    "+ the real RTE Tempo entities (hekmon/rtetempo) + mushroom installed.",
  deps: { "mini-graph-card": true, "plotly-graph": true, "mushroom-template-card": true },
  config: { prices: TEMPO_PRICES },
  devices,
  entity_registry: [...zhaEntities, ...z2mEntities],
  states: { ...zlStates, ...rteStates },
};
writeFixture("mono-tempo-real", monoTempoReal);

// ---------------------------------------------------------------- mono-tempo-no-rte
// Same meter, but RTE Tempo is NOT installed and mushroom is absent:
// Tempo hero must fall back to the STGE-decoded badge, identity/cycle/tarifs
// must use the built-in (markdown/tile) fallbacks, and no mushroom card may
// be emitted anywhere.
writeFixture("mono-tempo-no-rte", {
  ...monoTempoReal,
  description:
    "Same real TEMPO install, but WITHOUT the RTE Tempo integration and WITHOUT mushroom — STGE + built-in fallbacks.",
  deps: { "mini-graph-card": true, "plotly-graph": true, "mushroom-template-card": false },
  config: { prices: TEMPO_PRICES },
  states: zlStates,
});

// ---------------------------------------------------------------- mono-tempo-nodeps
writeFixture("mono-tempo-nodeps", {
  ...monoTempoReal,
  description: "Same install, but mini-graph-card and plotly-graph are NOT registered.",
  deps: { "mini-graph-card": false, "plotly-graph": false },
  config: { dep_wait_ms: 50, prices: { tempo: { hc_bleu: 0.1296, hp_bleu: 0.1609 } } },
});

// ---------------------------------------------------------------- mono-tempo-grid (v1.4b)
// Same real TEMPO install, NO `prices`, all four deps, the repository grid
// reachable (fetch "ok"), Energy dashboard never configured (prefs rejected):
// prices must come from the EDF Tarif Bleu grid (supplier presumed).
const ALL_DEPS = {
  "mini-graph-card": true, "plotly-graph": true, "mushroom-template-card": true, "card-mod": true,
};
writeFixture("mono-tempo-grid", {
  ...monoTempoReal,
  description:
    "Same real TEMPO install without `prices`: prices resolved from the public EDF Tarif Bleu grid (fetch ok, Energy prefs rejected).",
  deps: ALL_DEPS,
  config: {},
  fetch: "ok",
  energy_prefs: "reject",
});

// ---------------------------------------------------------------- mono-tempo-energy (v1.4b)
// Same, but the Energy dashboard prices exist (legacy `flow_from[]` format
// captured on core 2026.2.3, grid source only): they win over the grid.
const LIVE_ENERGY_PREFS = {
  energy_sources: [
    {
      type: "grid",
      flow_from: [
        { stat_energy_from: "sensor.compteur_electrique_easf01", stat_cost: null, entity_energy_price: null, number_energy_price: 0.1356 },
        { stat_energy_from: "sensor.compteur_electrique_easf02", stat_cost: null, entity_energy_price: null, number_energy_price: 0.1654 },
        { stat_energy_from: "sensor.compteur_electrique_easf03", stat_cost: null, entity_energy_price: null, number_energy_price: 0.1536 },
        { stat_energy_from: "sensor.compteur_electrique_easf04", stat_cost: null, entity_energy_price: null, number_energy_price: 0.1921 },
        { stat_energy_from: "sensor.compteur_electrique_easf05", stat_cost: null, entity_energy_price: null, number_energy_price: 0.1615 },
        { stat_energy_from: "sensor.compteur_electrique_easf06", stat_cost: null, entity_energy_price: null, number_energy_price: 0.7295 },
      ],
      flow_to: [],
      cost_adjustment_day: 0.0,
    },
  ],
  device_consumption: [],
  device_consumption_water: [],
};
writeFixture("mono-tempo-energy", {
  ...monoTempoReal,
  description:
    "Same real TEMPO install without `prices`: the Energy dashboard prices (legacy flow_from[], 6 EASF flows) win over the grid.",
  deps: ALL_DEPS,
  config: {},
  fetch: "ok",
  energy_prefs: LIVE_ENERGY_PREFS,
});

// ---------------------------------------------------------------- tri-hchp-synthetic
// Property-style naming (research-zlinky-tic.md §3-5): exercises the OTHER
// entity naming scheme plus the tri-only expose set.
const TRI_IEEE = "0x00158d0001111111";
const TRI_DEVICE = "cc001122334455667788990011223344";
const triProps = {
  // prop -> [state, attributes]
  total_apparent_power: ["2450", { unit_of_measurement: "VA", device_class: "apparent_power" }],
  apparent_power: ["800", { unit_of_measurement: "VA", device_class: "apparent_power" }], // SINSTS1
  apparent_power_ph_b: ["750", { unit_of_measurement: "VA", device_class: "apparent_power" }],
  apparent_power_ph_c: ["900", { unit_of_measurement: "VA", device_class: "apparent_power" }],
  rms_voltage: ["236", { unit_of_measurement: "V" }],
  rms_voltage_ph_b: ["237", { unit_of_measurement: "V" }],
  rms_voltage_ph_c: ["239", { unit_of_measurement: "V" }],
  rms_current: ["3", { unit_of_measurement: "A", state_class: "measurement", device_class: "current" }],
  rms_current_ph_b: ["3", { unit_of_measurement: "A", state_class: "measurement", device_class: "current" }],
  rms_current_ph_c: ["4", { unit_of_measurement: "A", state_class: "measurement", device_class: "current" }],
  average_rms_voltage_meas_period: ["236", { unit_of_measurement: "V" }],
  average_rms_voltage_measure_period_ph_b: ["237", { unit_of_measurement: "V" }], // "measure" oddity
  average_rms_voltage_meas_period_ph_c: ["238", { unit_of_measurement: "V" }],
  active_power: ["1900", { unit_of_measurement: "W", state_class: "measurement", device_class: "power" }],
  active_power_ph_b: ["1750", { unit_of_measurement: "W", state_class: "measurement", device_class: "power" }], // CCASN-1
  current_summ_delivered: ["12345.678", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }],
  current_tier1_summ_delivered: ["8000.123", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }],
  current_tier2_summ_delivered: ["4345.555", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }],
  active_energy_out_d01: ["8000.1", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }],
  active_energy_out_d02: ["4345.5", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }],
  meter_serial_number: ["811111111111", {}],
  site_id: ["01234567890123", {}],
  available_power: ["9", { unit_of_measurement: "kVA" }],
  power_threshold: ["9", { unit_of_measurement: "kVA" }],
  software_revision: ["2", {}],
  current_index_tarif: ["1", {}],
  current_price: ["HEURE CREUSE", {}],
  current_tarif: ["H PLEINE/CREUSE", {}],
  status_register: ["003A0001", {}],
  relais: ["0", {}],
  message1: ["PAS DE MESSAGE", {}],
  current_date: ["E260831120000", {}],
  active_power_max: ["4200", { unit_of_measurement: "VA" }], // SMAXSN1
  active_power_max_ph_b: ["3900", { unit_of_measurement: "VA" }],
  active_power_max_ph_c: ["4400", { unit_of_measurement: "VA" }],
  drawn_v_a_max_n1: ["3100", { unit_of_measurement: "VA" }],
  drawn_v_a_max_n1_p2: ["2900", { unit_of_measurement: "VA" }],
  drawn_v_a_max_n1_p3: ["3300", { unit_of_measurement: "VA" }],
};
const triStates = {};
const triEntities = [];
for (const [prop, [state, attributes]] of Object.entries(triProps)) {
  const eid = `sensor.linky_tri_${prop}`;
  triStates[eid] = { state, attributes };
  triEntities.push({
    entity_id: eid,
    device_id: TRI_DEVICE,
    unique_id: `${TRI_IEEE}_${prop}_zigbee2mqtt`,
    platform: "mqtt",
    disabled_by: null,
    original_name: prop,
  });
}
writeFixture("tri-hchp-synthetic", {
  description: "Synthetic three-phase HC/HP install, z2m property-style entity naming.",
  deps: { "mini-graph-card": true, "plotly-graph": true },
  config: { prices: { hc: 0.2068, hp: 0.27, subscription_monthly: 12.86 } },
  devices: [
    {
      id: TRI_DEVICE,
      manufacturer: "LiXee",
      model: "Lixee ZLinky",
      model_id: "ZLinky_TIC",
      name: "linky tri",
      sw_version: "4000-0017",
    },
  ],
  entity_registry: triEntities,
  states: triStates,
});

// ---------------------------------------------------------------- mono-base-synthetic
const BASE_IEEE = "0x00158d0002222222";
const BASE_DEVICE = "dd99887766554433221100aabbccddee";
const baseProps = {
  sinsts: ["450", { unit_of_measurement: "VA" }, "SINSTS"],
  irms1: ["2", { unit_of_measurement: "A", state_class: "measurement" }, "IRMS1"],
  urms1: ["234", { unit_of_measurement: "V" }, "URMS1"],
  umoy1: ["235", { unit_of_measurement: "V" }, "UMOY1"],
  ccasn: ["410", { unit_of_measurement: "W", state_class: "measurement" }, "CCASN"],
  east: ["5432.100", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }, "EAST"],
  easf01: ["5432.100", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }, "EASF01"],
  easf02: ["0.0", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }, "EASF02"],
  easd01: ["5432.1", { unit_of_measurement: "kWh", state_class: "total_increasing", device_class: "energy" }, "EASD01"],
  current_tarif: ["BASE", {}, "current_tarif"],
  current_price: ["BASE", {}, "current_price"],
  ntarf: ["1", {}, "NTARF"],
  smaxsn: ["2200", { unit_of_measurement: "VA" }, "SMAXSN"],
  smaxsn_1: ["1800", { unit_of_measurement: "VA" }, "SMAXSN-1"],
  pref: ["6", { unit_of_measurement: "kVA" }, "PREF"],
  pcoup: ["6", { unit_of_measurement: "kVA" }, "PCOUP"],
  status_register: ["023A0001", {}, "status_register"],
  vtic: ["2", {}, "VTIC"],
  meter_serial_number: ["033333333333", {}, "meter_serial_number"],
  site_id: ["09999999999999", {}, "site_id"],
};
const baseStates = {};
const baseEntities = [];
for (const [suffix, [state, attributes, key]] of Object.entries(baseProps)) {
  const eid = `sensor.linky_${suffix}`;
  baseStates[eid] = { state, attributes };
  baseEntities.push({
    entity_id: eid,
    device_id: BASE_DEVICE,
    unique_id: `${BASE_IEEE}_${key}_zigbee2mqtt`,
    platform: "mqtt",
    disabled_by: null,
    original_name: suffix,
  });
}
writeFixture("mono-base-synthetic", {
  description: "Synthetic single-phase BASE install, TIC-label entity naming.",
  deps: { "mini-graph-card": true, "plotly-graph": true },
  config: { language: "en" },
  devices: [
    {
      id: BASE_DEVICE,
      manufacturer: "LiXee",
      model: "Lixee ZLinky",
      model_id: "ZLinky_TIC",
      name: "linky",
      sw_version: "4000-0017",
    },
  ],
  entity_registry: baseEntities,
  states: baseStates,
});

// ---------------------------------------------------------------- mono-base-invite (v1.4b)
// BASE install (en), no `prices`, grid reachable: the meter cannot identify
// the supplier -> invitation card, no price / cost card.
writeFixture("mono-base-invite", {
  description: "Synthetic BASE install (en) without `prices`: supplier unknown -> invitation, no price cards.",
  deps: { "mini-graph-card": true, "plotly-graph": true, "mushroom-template-card": true },
  config: { language: "en" },
  fetch: "ok",
  energy_prefs: "reject",
  devices: [
    {
      id: BASE_DEVICE,
      manufacturer: "LiXee",
      model: "Lixee ZLinky",
      model_id: "ZLinky_TIC",
      name: "linky",
      sw_version: "4000-0017",
    },
  ],
  entity_registry: baseEntities,
  states: baseStates,
});

// ---------------------------------------------------------------- no-zlinky
writeFixture("no-zlinky", {
  description: "No LiXee device at all — dashboard must degrade to a single setup view.",
  deps: { "mini-graph-card": true, "plotly-graph": true },
  config: {},
  devices: [
    { id: "1234", manufacturer: "Signify", model: "Hue bulb", model_id: "LCT015", name: "Salon" },
  ],
  entity_registry: [
    { entity_id: "light.salon", device_id: "1234", unique_id: "hue-1", platform: "hue", disabled_by: null },
  ],
  states: { "light.salon": { state: "on", attributes: {} } },
});

function writeFixture(name, obj) {
  const path = join(fixturesDir, `${name}.json`);
  writeFileSync(path, JSON.stringify(obj, null, 2) + "\n");
  console.log(`wrote ${path}`);
}
