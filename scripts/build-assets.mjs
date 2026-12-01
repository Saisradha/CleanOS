
import {
  cpSync,
  copyFileSync,
  existsSync,
  readFileSync,
  rmSync,
  writeFileSync,
  mkdirSync
} from "node:fs";

import { createHash } from "node:crypto";

cpSync("public", "dist", { recursive: true });

// Preserve the existing personal wallpaper functionality
const photo = ".local-wallpaper/photo.jpg";
let revision = "";

if (existsSync(photo)) {
  revision = createHash("sha256")
    .update(readFileSync(photo))
    .digest("hex");

  copyFileSync(photo, "dist/personal.jpg");
} else {
  rmSync("dist/personal.jpg", { force: true });
}

writeFileSync(
  "dist/wallpaper.js",
  "window.personalWallpaper = " +
  JSON.stringify(revision) + ";\n"
);

// Bundle the three new wallpapers
const collection = ".local-wallpaper/collection";

const wallpapers = [
  "wallpaper-01.jpg",
  "wallpaper-02.jpg",
  "wallpaper-03.jpg"
];

mkdirSync("dist/wallpapers", { recursive: true });

for (const filename of wallpapers) {
  const source = `${collection}/${filename}`;

  if (!existsSync(source)) {
    throw new Error(`Missing wallpaper: ${source}`);
  }

  copyFileSync(source, `dist/wallpapers/${filename}`);

  console.log(`Wallpaper bundled: ${filename}`);
}

// Add rotation script after the existing launcher
let html = readFileSync("dist/index.html", "utf8");

html = html.replace(
  /<\/body>/i,
  '<script src="wallpaper-rotation.js"></script>\n</body>'
);

writeFileSync("dist/index.html", html);

console.log("CleanOS wallpaper collection ready.");
