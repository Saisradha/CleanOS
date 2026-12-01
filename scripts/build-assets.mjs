import { cpSync, copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

cpSync("public", "dist", { recursive: true });
const photo = ".local-wallpaper/photo.jpg";
let revision = "";
if (existsSync(photo)) {
  revision = createHash("sha256").update(readFileSync(photo)).digest("hex");
  copyFileSync(photo, "dist/personal.jpg");
} else {
  rmSync("dist/personal.jpg", { force: true });
}
writeFileSync("dist/wallpaper.js", "window.personalWallpaper = " + JSON.stringify(revision) + ";\n");
