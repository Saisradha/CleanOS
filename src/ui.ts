const main = document.querySelector("main")!,
  notice = document.querySelector("aside")!;
let prefs = readPrefs(),
  page = "home",
  selected = "",
  lastHome = "",
  lastSetting = "",
  noticeTimer = 0;
let discovered: Entry[] = [],
  present = new Set<string>(),
  report = "Checking registered shortcuts…",
  scanGeneration = 0;
declare interface Window { personalWallpaper?: string }
const wallNames = ["Plain", "Dusk", "Forest", "Horizon", "My photo"];
const wallClasses = ["", "dusk", "forest", "horizon", "personal"];
if (window.personalWallpaper && prefs.photoRevision !== window.personalWallpaper) {
  prefs.wall = 4;
  prefs.photoRevision = window.personalWallpaper;
  save();
} else if (prefs.wall === 4 && !window.personalWallpaper) {
  prefs.wall = 3;
}
function message(s: string) {
  notice.textContent = s;
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => (notice.hidden = true), 6500);
}
function save() {
  try {
    localStorage.setItem(prefKey, JSON.stringify(prefs));
  } catch {
    message("Storage unavailable. Changes apply for this session.");
  }
}
function entries() {
  const map = new Map<string, Entry>();
  for (const e of [...catalog, ...discovered, ...prefs.registry])
    map.set(e.key, e);
  const order = Array.from(new Set([...prefs.order, ...map.keys()]));
  return order.map((k) => map.get(k)).filter((e): e is Entry => !!e);
}
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  parent: HTMLElement,
  text = "",
) {
  const n = document.createElement(tag);
  n.textContent = text;
  parent.appendChild(n);
  return n;
}
function btn(
  parent: HTMLElement,
  label: string,
  key: string,
  action: () => void,
) {
  const b = el("button", parent, label);
  b.dataset.key = key;
  b.onclick = action;
  return b;
}
function focusables() {
  return Array.from(main.querySelectorAll<HTMLElement>("button,input"));
}
function focusKey(key: string) {
  const nodes = focusables();
  (nodes.find((n) => n.dataset.key === key) || nodes[0])?.focus();
}
function rerender() {
  render((document.activeElement as HTMLElement)?.dataset.key || "");
}
function clock() {
  const d = new Date();
  document.getElementById("time")!.textContent = d.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  document.getElementById("date")!.textContent = d.toLocaleDateString([], {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  document.querySelector<HTMLElement>(".clock")!.hidden = !prefs.clock;
}
function openPage(p: string, key = "") {
  if (p === "settings" && page === "home") {
    service("launch", {
      id: "com.palm.app.settings"
    }).catch((err) => {
      message(
        "Unable to open LG Settings. " +
        String(err instanceof Error ? err.message : err)
      );
    });

    return;
  }

  page = p;
  render(key);
}
function back() {
  if (page === "home") {
    if ("PalmServiceBridge" in window) webOS.platformBack();
    else message("You are on the home screen.");
  } else if (page === "edit" || page === "new") openPage("manage", selected);
  else if (page === "manage" || page === "info" || page === "reset" || page === "wallpapers")
    openPage("settings", lastSetting);
  else openPage("home", lastHome);
}
async function launch(e: Entry) {
  if (!e.id) {
    message("Set the application ID in Settings → Manage shortcuts.");
    return;
  }
  if (e.key === "adfree") {
    message(
      "Opening the installed YouTube variant. Both editions share this ID.",
    );
  }
  try {
    await service("launch", { id: e.id });
  } catch (err) {
    const reason = String(err instanceof Error ? err.message : err);
    message(
      "Could not open " +
        e.name +
        ". " +
        (/not exist|not found/i.test(reason)
          ? "Check that it is installed and its shortcut ID is correct."
          : reason),
    );
  }
}
async function scan() {
  const generation = ++scanGeneration;
  let mode = "Registered shortcuts",
    found: Entry[] = [],
    seen = new Set<string>(),
    fails = 0;
  if ("PalmServiceBridge" in window) {
    try {
      const r = await service("listApps", {});
      if (Array.isArray(r.apps)) {
        mode = "TV app list";
        for (const a of r.apps) {
          if (
            !a.id ||
            !a.title ||
            a.visible === false ||
            a.id === "com.cleanos.launcher"
          )
            continue;
          seen.add(a.id);
          const named = catalog.find(
            (e) => !e.id && e.name.toLowerCase() === a.title.toLowerCase(),
          );
          if (!catalog.some((e) => e.id === a.id))
            found.push({
              key: named?.key || a.id,
              name: a.title,
              id: a.id,
              mark: named?.mark || a.title.slice(0, 2),
            });
        }
      }
    } catch {
      mode = "Manual registry (TV app list unavailable)";
    }
    await Promise.all(
      Array.from(
        new Set(
          [...catalog, ...prefs.registry].map((e) => e.id).filter(Boolean),
        ),
      ).map(async (id) => {
        try {
          if ((await service("getAppLoadStatus", { appId: id })).exist)
            seen.add(id);
        } catch {
          fails++;
        }
      }),
    );
  } else mode = "Desktop preview";
  if (generation !== scanGeneration) return;
  discovered = found;
  present = seen;
  report =
    mode +
    " · " +
    seen.size +
    " confirmed IDs" +
    (fails ? " · " + fails + " status checks unavailable" : "");
  if (page === "home" || page === "info") rerender();
}
function shelf(title: string, items: Entry[], hero = false) {
  el(hero ? "h1" : "h2", main, title);
  if (!items.length) {
    el(
      "small",
      main,
      hero
        ? "Choose favorites in Settings."
        : "No visible apps confirmed by the TV.",
    );
    return;
  }
  const grid = el("div", main);
  grid.className = "grid" + (hero ? " hero" : "");
  for (const e of items) {
    const key = title + e.key;
    const b = btn(grid, "", key, () => {
      lastHome = key;
      launch(e);
    });
    b.className = "tile";
    b.dataset.brand = e.key;
    el("span", b, e.mark).className = "mark";
    el("span", b, e.name);
  }
}
function render(key = "") {
  main.textContent = "";
  document.body.className =
    (prefs.light ? "light " : "") + wallClasses[prefs.wall];
  document.body.dataset.page = page;
  clock();
  const list = entries();
  if (page === "home") {
    const visible = list.filter(e => !prefs.hidden.includes(e.key));
    const favorites = visible.filter(e => !e.input && prefs.favorites.includes(e.key));
    const apps = favorites.concat(visible.filter(e => !e.input && present.has(e.id) && !favorites.includes(e)));
    const stage = el("div", main); stage.className = "apple-stage";
    const left = el("div", stage); left.className = "apple-stack";
    const inputs = visible.filter(e => e.input);
    function utility(parent: HTMLElement, label: string, detail: string, id: string, action: () => void) {
      const b = btn(parent, "", id, action); b.className = "apple-glass apple-utility";
      el("small", b, label); el("strong", b, detail); return b;
    }
    const live = inputs.find(e => e.key === "live");
    if (live) utility(left, "WATCH", "Live TV", "Inputs" + live.key, () => launch(live));
    utility(left, "CINEMA", "Next wallpaper", "wall-next", () => {
      const w = (window as any).CleanOSWallpapers;
      if (w) w.next(); else openPage("wallpapers");
    });

    const brandLogos: Record<string,string> = {"youtube":"./logos/youtube.svg","netflix":"./logos/netflix.svg","prime":"./logos/prime.svg","hotstar":"./logos/hotstar.jpg","sony":"./logos/sony.png","zee":"./logos/zee.svg","store":"./logos/store.svg","spotify":"./logos/spotify.svg","adfree":"./logos/youtube.svg"};
    function renderBrandLogo(node: HTMLElement, e: Entry) {
      node.textContent = appMark(e);
      node.classList.remove("has-brand-logo");
      const src = brandLogos[e.key];
      if (!src) return;
      const image = document.createElement("img");
      image.className = "brand-art"; image.alt = "";
      image.onload = () => { if(image.parentNode === node) node.classList.add("has-brand-logo"); };
      image.onerror = () => { if(image.parentNode === node) {node.textContent = appMark(e);node.classList.remove("has-brand-logo");} };
      node.textContent = ""; node.appendChild(image); image.src = src;
    }
    let featured = apps[0];
    const showcase = btn(stage, "", "showcase", () => { if (featured) launch(featured); });
    showcase.className = "apple-glass apple-showcase";
    const tag = el("small", showcase, "YOUR ENTERTAINMENT");
    const logo = el("span", showcase); logo.className = "apple-logo";
    const name = el("strong", showcase);
    el("small", showcase, "Press OK to open");
    function feature(e: Entry) {
      featured = e; showcase.dataset.brand = e.key;
      renderBrandLogo(logo, e); name.textContent = e.name;
    }
    function appMark(e: Entry) { return e.key === "youtube" || e.key === "adfree" ? "\u25B6" : e.key === "spotify" ? "\u266B" : e.key === "hotstar" ? "\u2726" : e.mark; }
    if (featured) feature(featured); else { name.textContent = "Choose your apps"; showcase.disabled = true; }
    const right = el("div", stage); right.className = "apple-stack";
    utility(right, "PREFERENCES", "Settings", "settings", () => { lastHome = "settings"; openPage("settings", "theme"); });
    const hdmi = inputs.find(e => e.key === "hdmi1");
    if (hdmi) utility(right, "INPUT", "HDMI 1", "Inputshdmi1", () => launch(hdmi));
    const dock = el("div", main); dock.className = "apple-dock apple-glass";
    for (const e of apps.concat(inputs.filter(e => e.key !== "live" && e.key !== "hdmi1"))) {
      const k = (e.input ? "Inputs" : "Favorites") + e.key;
      const b = btn(dock, "", k, () => { lastHome = k; launch(e); });
      b.className = "apple-app"; b.dataset.brand = e.key;
      renderBrandLogo(el("span", b), e); el("small", b, e.name);
      b.addEventListener("focus", () => feature(e));
    }
    focusKey(key || lastHome || "Favorites" + prefs.favorites[0]);
    return;
  }
  btn(main, "‹  Back", "back", back);
  if (page === "settings") {
    el("h1", main, "Settings");
    const c = el("div", main);
    c.className = "controls";
    function option(label: string, id: string, fn: () => void) {
      btn(c, label, id, () => {
        lastSetting = id;
        fn();
      });
    }
    option("Theme · " + (prefs.light ? "Light" : "Dark"), "theme", () => {
      prefs.light = !prefs.light;
      save();
      rerender();
    });
    option("Wallpaper · " + wallNames[prefs.wall], "wall", () => {
      openPage("wallpapers", "wall-" + prefs.wall);
    });
    option("Clock · " + (prefs.clock ? "On" : "Off"), "clock", () => {
      prefs.clock = !prefs.clock;
      save();
      rerender();
    });
    option("Manage shortcuts", "manage", () => openPage("manage"));
    option("Device & diagnostics", "info", () => openPage("info"));
    option("Restore defaults", "reset", () => openPage("reset"));
  } else if (page === "wallpapers") {
    el("h1", main, "Wallpaper");
    const options = el("div", main);
    options.className = "grid wallpapers";
    wallNames.forEach((name, i) => {
      if (i === 4 && !window.personalWallpaper) return;
      const choice = btn(options, name, "wall-" + i, () => {
        prefs.wall = i;
        prefs.photoRevision = window.personalWallpaper;
        save();
        openPage("settings", "wall");
      });
      choice.className = "swatch " + wallClasses[i];
      choice.setAttribute("aria-pressed", String(i === prefs.wall));
    });
    el("p", main, "To use your own JPG or PNG, run this from the CleanOS folder on your PC.");
    el("code", main, 'npm run wallpaper:tv -- "C:\\Pictures\\photo.jpg"');
  } else if (page === "manage") {
    el("h1", main, "Manage shortcuts");
    btn(main, "+ Add shortcut", "add", () => {
      selected = "add";
      openPage("new", "name");
    });
    const grid = el("div", main);
    grid.className = "grid";
    for (const e of list)
      btn(
        grid,
        e.name + (prefs.hidden.includes(e.key) ? " · Hidden" : ""),
        e.key,
        () => {
          selected = e.key;
          openPage("edit", "favorite");
        },
      );
  } else if (page === "edit" || page === "new") {
    const e = list.find((e) => e.key === selected);
    el("h1", main, e?.name || "Add shortcut");
    const c = el("div", main);
    c.className = "controls";
    if (e) {
      btn(
        c,
        "Favorite · " + (prefs.favorites.includes(e.key) ? "On" : "Off"),
        "favorite",
        () => {
          prefs.favorites = toggle(prefs.favorites, e.key);
          save();
          rerender();
        },
      );
      btn(
        c,
        prefs.hidden.includes(e.key) ? "Hidden · Show" : "Visible · Hide",
        "hide",
        () => {
          prefs.hidden = toggle(prefs.hidden, e.key);
          save();
          rerender();
        },
      );
      for (const dir of [-1, 1])
        btn(c, dir < 0 ? "Move earlier" : "Move later", "move" + dir, () => {
          const i = list.indexOf(e),
            j = i + dir;
          if (!list[j]) return;
          [list[i], list[j]] = [list[j], list[i]];
          prefs.order = list.map((a) => a.key);
          save();
          rerender();
        });
      el("p", main, "Position " + (list.indexOf(e) + 1) + " of " + list.length);
    }
    const form = el("div", main);
    form.className = "controls fields";
    function field(label: string, value: string, k: string) {
      const node = el("input", form);
      node.dataset.key = k;
      node.placeholder = label;
      node.setAttribute("aria-label", label);
      node.value = value;
      return node;
    }
    const name = field("Shortcut name", e?.name || "", "name"),
      id = field("webOS application ID", e?.id || "", "id");
    btn(form, "Save shortcut", "save", () => {
      const appId = id.value.trim(),
        title = name.value.trim();
      if (
        !title ||
        !/^[-a-zA-Z0-9._]+$/.test(appId) ||
        appId === "com.cleanos.launcher"
      ) {
        message("Enter a name and a valid target application ID.");
        return;
      }
      const next: Entry = {
        key: e?.key || "custom-" + Date.now(),
        name: title,
        id: appId,
        mark: e?.mark || title.slice(0, 2),
        input: e?.input,
      };
      prefs.registry = prefs.registry
        .filter((a) => a.key !== next.key)
        .concat(next);
      save();
      openPage("manage", next.key);
      scan();
    });
    if (e?.key === "adfree")
      el(
        "p",
        main,
        "YouTube and YouTube AdFree share an application ID. Enable this shortcut only if you installed the AdFree edition.",
      );
  } else if (page === "info") {
    el("h1", main, "Device & diagnostics");
    el(
      "p",
      main,
      "Deployment target · LG 43UP7550PTZ · SDK 6.6.0 · Firmware 03.60.96",
    );
    el("p", main, report);
    el(
      "p",
      main,
      innerWidth + " × " + innerHeight + " · " + navigator.userAgent,
    );
    btn(main, "Refresh app status", "refresh", () => {
      message("Checking apps…");
      scan();
    });
  } else {
    el("h1", main, "Restore default configuration?");
    el(
      "p",
      main,
      "This clears your CleanOS shortcut edits, favorites and appearance settings.",
    );
    btn(main, "Restore defaults", "confirm", () => {
      prefs = defaults();
      prefs.photoRevision = window.personalWallpaper;
      save();
      openPage("settings", "reset");
      scan();
    });
  }
  focusKey(key);
}
document.addEventListener("focusin", (e) => {
  const n = e.target as HTMLElement;
  if (!main.contains(n)) return;
  n.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (page === "home") lastHome = n.dataset.key || "";
});
let pointerX = -1,
  pointerY = -1;
main.addEventListener("mousemove", (e) => {
  if (e.clientX === pointerX && e.clientY === pointerY) return;
  pointerX = e.clientX;
  pointerY = e.clientY;
  const b = (e.target as HTMLElement).closest("button");
  if (b && b !== document.activeElement) b.focus();
});
document.addEventListener("keydown", (ev) => {
  const active = document.activeElement as HTMLElement;
  if (
    (ev.key === "Enter" || ev.keyCode === 13) &&
    active instanceof HTMLButtonElement
  ) {
    ev.preventDefault();
    if (!ev.repeat)
      active.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    return;
  }
  if (
    ev.keyCode === 461 ||
    ev.key === "Escape" ||
    (ev.key === "Backspace" && active.tagName !== "INPUT")
  ) {
    ev.preventDefault();
    back();
    return;
  }
  if (
    active.tagName === "INPUT" &&
    (ev.key === "ArrowLeft" || ev.key === "ArrowRight")
  )
    return;
  const dirs: Record<string, number[]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  const d = dirs[ev.key];
  if (d) {
    ev.preventDefault();
    nearest(active.getBoundingClientRect(), focusables(), d[0], d[1])?.focus();
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    clock();
    if (page === "home") focusKey(lastHome);
  }
});
document.addEventListener("webOSRelaunch", () => {
  if (page === "home") focusKey(lastHome);
});
render();
scan();
setInterval(clock, 15000);
