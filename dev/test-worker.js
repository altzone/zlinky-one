// Runs test/harness.mjs inside a module worker: like Node, a worker has no
// DOM, no customElements and no localStorage, which is what the harness expects.
const send = (level) => (...a) => postMessage({ level, text: a.map((v) => (typeof v === "string" ? v : JSON.stringify(v))).join(" ") });
console.log = send("log");
console.error = send("error");
console.warn = send("warn");
console.info = send("info");
class Exit extends Error {}
globalThis.process = { env: {}, argv: [], exit(code) { postMessage({ exit: code }); throw new Exit(`exit ${code}`); } };
try {
  await import(`/test/harness.browser.mjs?t=${Date.now()}`);
  postMessage({ exit: 0 });
} catch (err) {
  if (!(err instanceof Exit)) postMessage({ level: "error", text: `harness crashed: ${err && err.stack ? err.stack : err}` }), postMessage({ exit: 2 });
}
