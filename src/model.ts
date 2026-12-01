interface Entry {
  key: string;
  name: string;
  id: string;
  mark: string;
  input?: boolean;
}
const catalog: Entry[] = [
  ["youtube", "YouTube", "youtube.leanback.v4", "▶"],
  ["netflix", "Netflix", "netflix", "N"],
  ["prime", "Prime Video", "amazon", "prime"],
  ["spotify", "Spotify", "spotify-beehive", "♫"],
  ["hotstar", "JioHotstar", "hotstar", "✦"],
  ["sony", "SonyLIV", "com.sonyliv2.tvapp", "LIV"],
  ["zee", "ZEE5", "com.zee5.app", "Z5"],
  ["store", "LG Content Store", "com.webos.app.discovery", "LG"],
  ["adfree", "YouTube AdFree", "youtube.leanback.v4", "▶"],
  ["hdmi1", "HDMI 1", "com.webos.app.hdmi1", "↳"],
  ["hdmi2", "HDMI 2", "com.webos.app.hdmi2", "↳"],
  ["live", "Live TV", "com.webos.app.livetv", "TV"],
].map(([key, name, id, mark]) => ({
  key,
  name,
  id,
  mark,
  input: /^(hdmi|live)/.test(key),
}));
interface Prefs {
  photoRevision?: string;
  light: boolean;
  wall: number;
  clock: boolean;
  favorites: string[];
  hidden: string[];
  order: string[];
  registry: Entry[];
}
const defaults = (): Prefs => ({
  light: false,
  wall: 3,
  clock: true,
  favorites: ["youtube", "netflix", "prime", "hotstar"],
  hidden: ["adfree"],
  order: [],
  registry: [],
});
const prefKey = "cleanos.preferences.v1";
function readPrefs(): Prefs {
  const d = defaults();
  try {
    const p = JSON.parse(localStorage.getItem(prefKey) || "{}");
    for (const k of ["light", "clock"] as const)
      if (typeof p[k] === "boolean") d[k] = p[k];
    if ([0, 1, 2, 3, 4].includes(p.wall)) d.wall = p.wall;
    if (typeof p.photoRevision === "string") d.photoRevision = p.photoRevision;
    for (const k of ["favorites", "hidden", "order"] as const)
      if (Array.isArray(p[k]))
        d[k] = p[k].filter((v: unknown) => typeof v === "string");
    if (Array.isArray(p.registry))
      d.registry = p.registry.filter(
        (e: Entry) =>
          e &&
          [e.key, e.name, e.id, e.mark].every((s) => typeof s === "string"),
      );
  } catch {}
  return d;
}
function toggle(list: string[], key: string) {
  return list.includes(key) ? list.filter((s) => s !== key) : list.concat(key);
}
function nearest(
  origin: DOMRect,
  nodes: HTMLElement[],
  dx: number,
  dy: number,
) {
  const x = origin.left + origin.width / 2,
    y = origin.top + origin.height / 2;
  let best: HTMLElement | undefined,
    score = Infinity;
  for (const n of nodes) {
    const r = n.getBoundingClientRect(),
      sx = r.left + r.width / 2 - x,
      sy = r.top + r.height / 2 - y;
    const forward = sx * dx + sy * dy,
      side = Math.abs(sx * dy - sy * dx);
    if (forward < 2 || (dx && side > (origin.height + r.height) * 0.4))
      continue;
    const cost = forward + side * 2.5;
    if (cost < score) {
      best = n;
      score = cost;
    }
  }
  return best;
}
