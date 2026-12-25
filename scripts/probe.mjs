import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { buildCreateTemplate } from "./build-create-template.mjs";
buildCreateTemplate();
const cli = path.resolve("packages/create-nasu-stack/index.mjs");
const short = os.tmpdir(), long = fs.realpathSync.native(os.tmpdir());
console.log("short", short, "long", long);
for (const [label, base] of [["short", short], ["long", long]]) {
  const w = fs.mkdtempSync(path.join(base, "probe-"));
  for (const kind of ["vite", "astro", "repository-pulse"]) {
    execFileSync(process.execPath, [cli, kind, "--template", kind, "--yes"], { cwd: w });
    const d = path.join(w, kind);
    const sh = (c) => spawnSync(c, { cwd: d, shell: true, encoding: "utf8" });
    sh("npm ci --no-audit --no-fund");
    const b = sh("npm run build");
    console.log(`=== ${label} ${kind} exit ${b.status}`);
    console.log((b.stdout + b.stderr).slice(-1500));
    const dist = path.join(d, "dist");
    if (fs.existsSync(dist)) {
      for (const f of fs.readdirSync(dist, { recursive: true })) { const s = fs.statSync(path.join(dist, String(f))); if (s.isFile()) console.log("   ", f, s.size); }
      console.log(fs.readFileSync(path.join(dist, "index.html"), "utf8").slice(0, 900));
    }
  }
}
