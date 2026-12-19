// Browser stand-ins for the few Node built-ins test/harness.mjs uses, so the
// harness can run in a Web Worker when Node.js is not installed. Paths are
// URL paths relative to the repository root served by dev/serve.py.
const norm = (p) => {
  const out = [];
  for (const part of String(p).split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return "/" + out.join("/");
};
export const join = (...parts) => norm(parts.join("/"));
export const dirname = (p) => norm(String(p).replace(/\/[^/]*$/, "") || "/");
export const fileURLToPath = (u) => new URL(u).pathname.replace(/\.browser\.mjs$/, ".mjs");

const sync = (method, url, body) => {
  const x = new XMLHttpRequest();
  x.open(method, url, false);
  x.send(body ?? null);
  return x;
};
export function readFileSync(path) {
  const x = sync("GET", norm(path));
  if (x.status !== 200) throw new Error(`ENOENT: ${path} (${x.status})`);
  return x.responseText;
}
export function readdirSync(path) {
  const x = sync("GET", `/__ls?dir=${encodeURIComponent(norm(path))}`);
  if (x.status !== 200) throw new Error(`ENOENT: ${path}`);
  return JSON.parse(x.responseText);
}
export function spawnSync(cmd, args = [], opts = {}) {
  // Spawning Python once per template is too slow for a worker driven by
  // synchronous requests: the Jinja render checks only run under Node.
  if (args[0] === "-c" && !globalThis.__zlJinja) return { status: 1, stdout: "", stderr: "Jinja checks are skipped in the browser runner" };
  const x = sync("POST", "/__spawn", JSON.stringify({ cmd, args, input: opts.input ?? "" }));
  if (x.status !== 200) return { status: 1, stdout: "", stderr: x.responseText };
  return JSON.parse(x.responseText);
}
