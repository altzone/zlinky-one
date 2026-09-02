#!/usr/bin/env python3
"""Minimal Home-Assistant-flavoured Jinja renderer for the harness (v1.4).

stdin: JSON {"template": "...", "states": {"sensor.x": "770", ...}}
stdout: the rendered string. Implements the subset the dashboard emits:
states(), is_number, float/int (with default), sqrt, round (HA semantics:
precision 0 -> int), max/min on lists, ~ concat.
"""
import json, math, sys
import jinja2

_S = object()


def main():
    req = json.load(sys.stdin)
    states = req.get("states", {})
    env = jinja2.Environment()

    def st(eid):
        return states.get(eid, "unknown")

    def f_int(v, default=_S, base=10):
        try:
            return int(v, base) if isinstance(v, str) else int(v)
        except (ValueError, TypeError):
            if default is _S:
                raise
            return default

    def f_float(v, default=_S):
        try:
            return float(v)
        except (ValueError, TypeError):
            if default is _S:
                raise
            return default

    def is_number(v):
        try:
            f = float(v)
        except (ValueError, TypeError):
            return False
        return math.isfinite(f)

    def f_round(v, precision=0, method="common", default=_S):
        try:
            value = round(float(v), precision)
            return int(value) if precision == 0 else value
        except (ValueError, TypeError):
            if default is _S:
                raise
            return default

    def f_sqrt(v):
        return math.sqrt(float(v))

    env.filters.update({"int": f_int, "float": f_float, "is_number": is_number, "round": f_round, "sqrt": f_sqrt})
    env.globals.update({"states": st, "is_number": is_number, "sqrt": f_sqrt})
    env.globals["is_state"] = lambda e, s: st(e) == s
    sys.stdout.write(env.from_string(req["template"]).render())


if __name__ == "__main__":
    main()
