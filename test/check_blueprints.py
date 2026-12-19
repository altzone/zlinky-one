#!/usr/bin/env python3
"""Checks the blueprints without a Home Assistant: structure (every `!input`
is declared, every input is used, source_url matches the file) and logic — the
variables and conditions are rendered with Jinja on simulated triggers, with
stand-ins for the few Home Assistant helpers they use.

    python test/check_blueprints.py        (needs PyYAML and Jinja2)
"""
import ast
import datetime as dt
import pathlib
import re
import sys

import jinja2
import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIR = ROOT / "blueprints" / "automation" / "zlinky_one"
NOW = dt.datetime(2026, 12, 19, 20, 0, 0, tzinfo=dt.timezone.utc)
failures = []


class Input:
    def __init__(self, name):
        self.name = name


yaml.SafeLoader.add_constructor("!input", lambda loader, node: Input(loader.construct_scalar(node)))


def check(ok, label):
    if not ok:
        failures.append(label)
        print("FAIL", label)


class State:
    def __init__(self, state, unit=None, reported=NOW):
        self.state = state
        self.attributes = {"unit_of_measurement": unit} if unit else {}
        self.last_reported = reported


class States:
    def __init__(self, table):
        self.table = table

    def __call__(self, entity_id):
        s = self.table.get(entity_id)
        return s.state if s else "unknown"

    def __getitem__(self, entity_id):
        return self.table.get(entity_id)


def to_int(value, default=0, base=10):
    try:
        return int(str(value), base) if base != 10 else int(float(value))
    except (TypeError, ValueError):
        return default


def to_float(value, default=0.0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def as_datetime(value, default=None):
    if isinstance(value, dt.datetime):
        return value
    try:
        return dt.datetime.fromisoformat(str(value))
    except ValueError:
        return default


def env_for(table):
    env = jinja2.Environment(undefined=jinja2.StrictUndefined)
    env.filters.update({
        "int": to_int, "float": to_float, "as_datetime": as_datetime, "as_local": lambda d: d,
        "as_timestamp": lambda d: d.timestamp(),
        "timestamp_custom": lambda ts, fmt: dt.datetime.fromtimestamp(ts, dt.timezone.utc).strftime(fmt),
    })
    env.tests["match"] = lambda value, pattern: re.match(pattern, str(value)) is not None
    states = States(table)
    env.globals.update({
        "states": states, "now": lambda: NOW,
        "state_attr": lambda e, a: (states[e].attributes.get(a) if states[e] else None),
    })
    return env


def native(text):
    """Home Assistant turns a rendered template into a native type."""
    text = text.strip()
    try:
        return ast.literal_eval(text)
    except (ValueError, SyntaxError):
        return text


def render(env, value, ctx):
    if isinstance(value, str) and ("{{" in value or "{%" in value):
        return native(env.from_string(value).render(ctx))
    return value


def walk(node, found):
    if isinstance(node, Input):
        found.add(node.name)
    elif isinstance(node, dict):
        for v in node.values():
            walk(v, found)
    elif isinstance(node, list):
        for v in node:
            walk(v, found)


def load(name):
    doc = yaml.safe_load((DIR / name).read_text(encoding="utf-8"))
    bp = doc["blueprint"]
    declared = set(bp["input"])
    used = set()
    walk({k: v for k, v in doc.items() if k != "blueprint"}, used)
    check(used <= declared, f"{name}: !input not declared: {sorted(used - declared)}")
    check(declared <= used, f"{name}: input never used: {sorted(declared - used)}")
    check(bp["source_url"].endswith(f"/blueprints/automation/zlinky_one/{name}"), f"{name}: source_url names the file")
    check(bp["name"].startswith("ZLinky One — ") and bp["domain"] == "automation", f"{name}: name and domain")
    for key, spec in bp["input"].items():
        check("selector" in spec and "name" in spec, f"{name}: input {key} has a name and a selector")
    return doc


def run(doc, inputs, trigger=None, this_last=None, table=None):
    """-> (variables after the conditions passed, or None when a condition stops the run)."""
    env = env_for(table or {})
    resolve = lambda v: inputs[v.name] if isinstance(v, Input) else v
    ctx = {"trigger": trigger or {}, "this": {"attributes": {"last_triggered": this_last}}}
    for key, value in (doc.get("trigger_variables") or {}).items():
        ctx[key] = resolve(value)
    for key, value in (doc.get("variables") or {}).items():
        ctx[key] = render(env, resolve(value), ctx)
    for cond in doc.get("conditions") or []:
        if not render(env, cond["value_template"], ctx):
            return None
    return ctx


def st(state):
    return None if state is None else {"state": state}


# ── Tempo day ──
doc = load("linky_tempo_day.yaml")
tempo = lambda old, new, colors=("rouge",), last=None: run(doc, {"colors": list(colors), "color_sensor": "sensor.x"}, {"from_state": st(old), "to_state": st(new)}, last)
r = tempo("013AC401", "0D3AC401")
check(r and r["color"] == "rouge" and r["previous"] == "" and r["message"] == "Demain sera un jour Tempo Rouge.", "tempo: the meter announces red")
check(tempo("0D3AC401", "0D3AC400") is None, "tempo: another bit of the register moves, same colour -> silent")
check(tempo("013AC401", "053AC401") is None, "tempo: blue announced, only red wanted -> silent")
r = tempo("013AC401", "093AC401", colors=("blanc", "rouge"))
check(r and r["message"] == "Demain sera un jour Tempo Blanc.", "tempo: white announced, white wanted")
r = tempo("inconnu", "Rouge")
check(r and r["color"] == "rouge", "tempo: RTE sensor, unknown -> Rouge")
check(tempo("Rouge", "inconnu") is None and tempo("Rouge", "unavailable") is None, "tempo: colour gone -> silent")
check(tempo("unavailable", "Rouge", last=NOW - dt.timedelta(hours=2)) is None, "tempo: back from a dropout, announced 2 h ago -> not repeated")
check(tempo("unavailable", "Rouge", last=NOW - dt.timedelta(hours=30)) is not None and tempo(None, "Rouge") is not None, "tempo: back from a dropout, nothing announced lately -> announced")
check(tempo("Bleu", "Rouge", last=NOW - dt.timedelta(minutes=5)) is not None, "tempo: a real change is always announced")

# ── power limit ──
doc = load("linky_power_limit.yaml")
def power(va, limit="6", unit="kVA", last=None, cooldown=30):
    table = {"sensor.s": State(str(va), "VA"), "sensor.p": State(limit, unit)}
    return run(doc, {"power_sensor": "sensor.s", "limit_sensor": "sensor.p", "threshold": 90, "cooldown": cooldown, "duration": {"seconds": 30}}, {}, last, table)
r = power(5600)
check(r and r["power"] == 5600 and r["limit_va"] == 6000 and r["percent"] == 93 and
      " ".join(r["message"].split()) == "Le logement appelle 5600 VA, soit 93 % des 6 kVA souscrits. Au-delà, le compteur peut couper.", f"power: message ({r and r['message']})")
check(power(5600, "9000", "VA")["limit_va"] == 9000 and power(5600, "4.5", None)["limit_va"] == 4500, "power: limit in VA, or in kVA without a unit")
check("4,5 kVA" in power(4400, "4.5")["message"], "power: decimal comma")
check(power(5600, last=NOW - dt.timedelta(minutes=10)) is None and power(5600, last=NOW - dt.timedelta(minutes=31)) is not None, "power: cooldown")
check(power(5600, "unavailable") is None, "power: no limit -> silent")
trig = doc["triggers"][0]
tenv = env_for({"sensor.s": State("5400", "VA"), "sensor.p": State("6", "kVA")})
tctx = {"power_sensor": "sensor.s", "limit_sensor": "sensor.p", "threshold": 90}
check(render(tenv, trig["value_template"], tctx) is True, "power: trigger true at 90 %")
tenv = env_for({"sensor.s": State("5399", "VA"), "sensor.p": State("6", "kVA")})
check(render(tenv, trig["value_template"], tctx) is False, "power: trigger false under 90 %")
tenv = env_for({"sensor.s": State("5400", "VA"), "sensor.p": State("unavailable", "kVA")})
check(render(tenv, trig["value_template"], tctx) is False, "power: trigger false without a limit")
check(isinstance(trig["for"], Input) and trig["for"].name == "duration", "power: the duration input drives `for`")

# ── phase balance (three-phase) ──
doc = load("linky_phase_balance.yaml")
def phases(p1, p2, p3, share=65, min_load=2000, limit=0, last=None, cooldown=120):
    table = {"sensor.a": State(str(p1), "VA"), "sensor.b": State(str(p2), "VA"), "sensor.c": State(str(p3), "VA")}
    inputs = {"phase_a": "sensor.a", "phase_b": "sensor.b", "phase_c": "sensor.c", "share": share, "min_load": min_load,
              "phase_limit": limit, "cooldown": cooldown, "duration": {"minutes": 10}}
    trig = doc["triggers"][0]
    tctx = {"phase_a": "sensor.a", "phase_b": "sensor.b", "phase_c": "sensor.c", "threshold": share, "min_load": min_load, "phase_limit": limit}
    return render(env_for(table), trig["value_template"], tctx), run(doc, inputs, {}, last, table)
fired, r = phases(2650, 520, 310)
check(fired is True and r and r["phase"] == "L1" and r["share"] == 76 and r["power"] == 2650 and r["total"] == 3480 and
      " ".join(r["message"].split()) == "La phase L1 porte 76 % de la charge (2650 VA sur 3480 VA). Reportez un appareil sur une autre phase pour rééquilibrer.",
      f"phases: one phase carries most of the load ({r and r['message']})")
check(phases(1920, 980, 580)[0] is False, "phases: 55 % on one phase stays under the 65 % threshold")
check(phases(1920, 980, 580, share=50)[0] is True and phases(520, 2650, 310)[1]["phase"] == "L2" and phases(310, 520, 2650)[1]["phase"] == "L3",
      "phases: the threshold is the input, the most loaded phase is named")
check(phases(900, 60, 40)[0] is False, "phases: a light load is never an imbalance")
check(phases(900, 60, 40, min_load=0)[0] is True, "phases: unless the minimum load is set to zero")
fired, r = phases(4200, 3900, 3800, limit=4000)
check(fired is True and r and " ".join(r["message"].split()) == "La phase L1 appelle 4200 VA, au-dessus des 4000 VA fixés pour une phase. Reportez un appareil sur une autre phase.",
      f"phases: a phase above its own limit, however balanced ({r and r['message']})")
check(phases(3900, 3900, 3800, limit=4000)[0] is False, "phases: under the per-phase limit and balanced -> silent")
fired, r = phases(2650, "unavailable", 310)
check(fired is False and r is None, "phases: a phase unavailable -> silent")
check(phases(0, 0, 0, min_load=0)[0] is False, "phases: nothing drawn -> silent")
check(phases(2650, 520, 310, last=NOW - dt.timedelta(minutes=60))[1] is None and phases(2650, 520, 310, last=NOW - dt.timedelta(minutes=121))[1] is not None, "phases: cooldown")
check(isinstance(doc["triggers"][0]["for"], Input) and doc["triggers"][0]["for"].name == "duration", "phases: the duration input drives `for`")

# ── meter events ──
doc = load("linky_meter_events.yaml")
def event(old, new, events=("breaker", "overpower", "overvoltage"), end=False):
    r = run(doc, {"events": list(events), "notify_end": end, "status_sensor": "sensor.x"}, {"from_state": st(old), "to_state": st(new)})
    return r and r["message"]
check(event("013AC401", "013AC403") == "Compteur Linky : le compteur a coupé l'alimentation (surpuissance).", "events: breaker opened on overpower")
check(event("013AC401", "013AC407") == "Compteur Linky : le compteur a coupé l'alimentation (délestage).", "events: breaker opened on load shedding")
check(event("013AC401", "013AC4C1") == "Compteur Linky : la puissance de référence est dépassée ; surtension sur le réseau.", "events: two events at once")
check(event("013AC401", "013AC400") is None and event("013AC401", "0D3AC401") is None, "events: other bits -> silent")
check(event("013AC403", "013AC401") is None and event("013AC403", "013AC401", end=True) == "Compteur Linky : le compteur a rétabli l'alimentation.", "events: back to normal only when asked")
check(event("013AC401", "013AC411") is None and event("013AC401", "013AC411", events=("cover",)) == "Compteur Linky : le cache-bornes est ouvert.", "events: cover only when ticked")
check(event("013AC401", "013BC401", events=("clock",)) == "Compteur Linky : l'horloge du compteur est en mode dégradé.", "events: degraded clock")
check(event("unavailable", "013AC403") is None and event(None, "013AC403") is None and event("013AC401", "unavailable") is None and event("013AC401", "12") is None, "events: nothing from or to an unreadable register")

# ── silent meter ──
doc = load("linky_silent.yaml")
old = NOW - dt.timedelta(minutes=47)
def silent(state, reported):
    table = {"sensor.s": State(state, "VA", reported)}
    env = env_for(table)
    ctx = {"watch_sensor": "sensor.s", "silence": 30}
    stale = render(env, doc["triggers"][1]["value_template"], ctx)
    back = render(env, doc["actions"][1]["then"][0]["wait_template"], ctx)
    r = run(doc, {"watch_sensor": "sensor.s", "silence": 30, "notify_back": True}, {}, None, table)
    return stale, back, " ".join(r["message"].split()), r["event"]
check(silent("750", NOW - dt.timedelta(minutes=3))[:2] == (False, True), "silent: fresh value -> no alert, 'back' true")
s = silent("750", old)
check(s[:2] == (True, False) and s[2] == "Le compteur Linky ne répond plus : aucune nouvelle du ZLinky depuis 30 minutes (dernière valeur reçue à 19:13)." and s[3] == "lost", f"silent: stale value -> alert ({s})")
check(silent("unavailable", old)[:2] == (False, False), "silent: unavailable is the state trigger's job, and is not 'back'")
check(doc["triggers"][0]["to"] == ["unavailable", "unknown"] and doc["triggers"][0]["for"]["minutes"].name == "silence", "silent: state trigger with the delay input")
then = doc["actions"][1]["then"]
check(then[1]["variables"] == {"event": "back", "message": "Le compteur Linky répond à nouveau."} and then[2]["sequence"].name == "alert_action", "silent: the return message runs the same action")

for name in ("linky_off_peak.yaml", "linky_relay_follow.yaml"):
    load(name)

if failures:
    print(f"{len(failures)} blueprint check(s) failed")
    sys.exit(1)
print("blueprints: all checks green")
