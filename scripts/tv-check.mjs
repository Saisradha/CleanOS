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
  const action = process.argv[3];
  if (action === "--horizon") {
    await evaluate(`(() => {
      const select = key => document.querySelector('[data-key="' + key + '"]').onclick();
      select("settings"); select("wall"); select("wall-3"); select("back");
    })()`);
    const details = await evaluate(`(async () => {
      const image = new Image();
      image.src = "./horizon.jpg";
      await image.decode();
      return {width:image.naturalWidth, dashboard:page, saved:readPrefs().wall,
        background:getComputedStyle(document.body,"::before").backgroundImage};
    })()`);
    assert.equal(details.width,1920);
    assert.equal(details.saved,3);
    assert.equal(details.dashboard,"home");
    assert.match(details.background,/horizon\.jpg/);
    console.log("Horizon decoded, selected and saved on the TV.");
    if(process.argv[4]){
      const {writeFile} = await import("node:fs/promises");
      const shot = await command("Page.captureScreenshot", {format:"jpeg",quality:80});
      await writeFile(process.argv[4],Buffer.from(shot.data,"base64"));
    }
  } else if (action === "--clock") {
    console.log(
      await evaluate(
        "({clock:prefs.clock, saved:localStorage.getItem(prefKey)!==null, visible:!document.querySelector('.clock').hidden})",
      ),
    );
  } else if (action === "--toggle-clock") {
    console.log(
      await evaluate(`(() => {
      document.querySelector('[data-key="settings"]').onclick();
      document.querySelector('[data-key="clock"]').onclick();
      document.querySelector('[data-key="back"]').onclick();
      return {clock:prefs.clock, persisted:readPrefs().clock};
    })()`),
    );
  } else if (action === "--offline") {
    const conditions = {
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    };
    await command("Network.enable", {});
    try {
      await command("Network.emulateNetworkConditions", {
        ...conditions,
        offline: true,
      });
      const oldStart = await evaluate("performance.timing.navigationStart");
      await command("Page.reload", { ignoreCache: true });
      let ready = false;
      for (let attempt = 0; attempt < 30; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        try {
          ready = await evaluate(
            `performance.timing.navigationStart > ${oldStart} && document.title==='CleanOS' && !navigator.onLine && !!document.querySelector('.hero button') && present.size>0`,
          );
          if (ready) break;
        } catch {
          /* The document changes during navigation. */
        }
      }
      assert.ok(ready, "Offline dashboard failed to initialize");
      console.log("Dashboard and installed shortcuts loaded offline.");
      await evaluate("focusKey('settings')");
      for (const [key, code, expectedPage, expectedFocus] of [
        ["Enter", 13, "settings", "theme"],
        ["ArrowRight", 39, "settings", "wall"],
        ["BrowserBack", 461, "home", "settings"],
      ]) {
        for (const type of ["keyDown", "keyUp"])
          await command("Input.dispatchKeyEvent", {
            key,
            type,
            windowsVirtualKeyCode: code,
          });
        const state = await evaluate(
          "({page,focus:document.activeElement.dataset.key})",
        );
        assert.deepEqual(state, { page: expectedPage, focus: expectedFocus });
        console.log(key, state);
      }
      const point = await evaluate(
        "(() => {const r=document.activeElement.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()",
      );
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
        await command("Input.dispatchMouseEvent", {
          type,
          ...point,
          button: type === "mouseMoved" ? "none" : "left",
          clickCount: type === "mouseMoved" ? 0 : 1,
        });
      }
      assert.equal(await evaluate("page"), "settings");
      await evaluate("back()");
      console.log("Inspector pointer opened Settings.");
    } finally {
      await command("Network.emulateNetworkConditions", {
        ...conditions,
        offline: false,
      });
      await command("Network.disable", {});
    }
  } else if (action === "--shortcut") {
    const key = JSON.stringify(process.argv[4]);
    console.log(
      await evaluate(`(() => {
      const tile=Array.from(document.querySelectorAll('.tile')).find(b=>b.dataset.brand===${key});
      if (!tile || document.hidden) throw Error('Visible launcher tile required');
      tile.onclick();
      return {requested:tile.textContent};
    })()`),
    );
  } else {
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
  }
} finally {
  socket.close();
}
process.exit(0);
