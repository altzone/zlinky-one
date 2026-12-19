"""Development server for ZLinky One: card preview and the test harness in a
browser, for machines without Node.js.

    python dev/serve.py [port]
    http://localhost:8765/dev/preview.html      the cards, with mock data
    http://localhost:8765/dev/run-tests.html    test/harness.mjs in a worker

Binds to 127.0.0.1 only. The two helper endpoints exist for the harness:
/__ls lists a repository directory, /__spawn runs one of the repository's own
Python helpers (nothing else) and returns its output.
"""
import json
import os
import subprocess
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPAWNABLE = {"test/jinja-render.py", "scripts/sync_bundled_tariffs.py"}
NODE_IMPORTS = ('"node:fs"', '"node:child_process"', '"node:path"', '"node:url"')


def inside(path):
    """Repository-relative URL path -> absolute path, or None if it escapes."""
    full = os.path.realpath(os.path.join(ROOT, path.lstrip("/")))
    return full if full == ROOT or full.startswith(ROOT + os.sep) else None


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass

    def reply(self, code, body, ctype="application/json"):
        data = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == "/test/harness.browser.mjs":
            with open(os.path.join(ROOT, "test", "harness.mjs"), encoding="utf-8") as fh:
                src = fh.read()
            for spec in NODE_IMPORTS:
                src = src.replace(spec, '"/dev/shims/node.js"')
            return self.reply(200, src, "text/javascript")
        if url.path == "/__ls":
            full = inside(parse_qs(url.query).get("dir", [""])[0])
            if not full or not os.path.isdir(full):
                return self.reply(404, "[]")
            return self.reply(200, json.dumps(sorted(os.listdir(full))))
        return super().do_GET()

    def do_POST(self):
        if urlparse(self.path).path != "/__spawn":
            return self.reply(404, "{}")
        req = json.loads(self.rfile.read(int(self.headers.get("Content-Length", "0"))) or b"{}")
        args = [str(a) for a in req.get("args", [])]
        if args[:2] == ["-c", "import jinja2"] and len(args) == 2:
            cmd = [sys.executable, "-c", "import jinja2"]
        else:
            full = inside(args[0]) if args else None
            rel = os.path.relpath(full, ROOT).replace(os.sep, "/") if full else ""
            if rel not in SPAWNABLE:
                return self.reply(403, json.dumps({"status": 1, "stdout": "", "stderr": "not allowed"}))
            cmd = [sys.executable, full] + [a for a in args[1:] if a == "--check"]
        try:
            run = subprocess.run(cmd, input=str(req.get("input", "")), capture_output=True, text=True,
                                 encoding="utf-8", cwd=ROOT, timeout=60)
            out = {"status": run.returncode, "stdout": run.stdout, "stderr": run.stderr}
        except Exception as err:  # the harness treats a failed spawn as "tool missing"
            out = {"status": 1, "stdout": "", "stderr": str(err)}
        return self.reply(200, json.dumps(out))


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
