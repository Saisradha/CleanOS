// Use the loopback WebSocket URL printed by ares-inspect for CleanOS.
import assert from "node:assert/strict";
const endpoint = new URL(process.argv[2]);
assert.equal(endpoint.protocol, "ws:");
assert.ok(["127.0.0.1", "localhost"].includes(endpoint.hostname));
const socket = new WebSocket(endpoint);
await new Promise((resolve, reject) => {
  socket.onopen = resolve;
  socket.onerror = reject;
});
let sequence = 0;
const pending = new Map();
socket.onmessage = (e) => {
  const m = JSON.parse(e.data);
  pending.get(m.id)?.(m);
};
async function command(method, params) {
  const id = ++sequence;
  const response = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(Error("Inspector timed out"));
    }, 12000);
    pending.set(id, (m) => {
      clearTimeout(timer);
      pending.delete(id);
      resolve(m);
    });
    socket.send(JSON.stringify({ id, method, params }));
  });
  if (response.error) throw Error(JSON.stringify(response.error));
  return response.result;
}
async function evaluate(expression) {
  const r = await command("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.exceptionDetails)
    throw Error(
      r.exceptionDetails.exception?.description || r.exceptionDetails.text,
    );
  return r.result.value;
}
try {
  assert.equal(await evaluate("document.title"), "CleanOS");
  console.log(
    await evaluate(
      "({agent:navigator.userAgent,viewport:[innerWidth,innerHeight],report,apps:entries().map(e=>[e.name,e.id,present.has(e.id)]),timing:performance.timing.domContentLoadedEventEnd-performance.timing.navigationStart,focus:document.activeElement.textContent})",
    ),
  );
  if (process.argv.includes("--interaction")) {
    const before = await evaluate("document.activeElement.dataset.key");
    await command("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "ArrowRight",
      windowsVirtualKeyCode: 39,
    });
    await command("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "ArrowRight",
      windowsVirtualKeyCode: 39,
    });
    assert.notEqual(
      await evaluate("document.activeElement.dataset.key"),
      before,
    );
    console.log(
      "Focus outline:",
      await evaluate("getComputedStyle(document.activeElement).outlineStyle"),
    );
    console.log(
      "Unknown app response:",
      await evaluate(
        "service('launch',{id:'com.cleanos.missing.test'}).then(()=> 'unexpected success',e=>e.message)",
      ),
    );
    console.log(
      "Launch request:",
      await evaluate(
        "service('launch',{id:'com.webos.app.livetv'}).then(r=>r,e=>e.message)",
      ),
    );
  }
} finally {
  socket.close();
}
process.exit(0);
