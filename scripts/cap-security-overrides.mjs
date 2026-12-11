/**
 * `pnpm audit --fix` が足した overrides を、修正版の major に留めます。
 *
 * **audit --fix は修正版を `'>=7.1.1'` の形で書きます。** 上限が無いので、
 * 解決時には最新の major まで飛びます。2026-12-07 の週次修正では
 * `cross-spawn@>=7.0.0 <7.1.1: '>=7.1.1'` が 8.0.0（ESM のみ・default export 無し）
 * に解決され、shadcn CLI の execa が起動時に落ちました。
 * 「脆弱性を直す」つもりの自動更新が、こっそり major を上げていたことになります。
 *
 * ここでは **今回の実行で新しく足された** override だけを見て、値が
 * `>=X.Y.Z` なら `^X.Y.Z` に書き換えます。修正版そのものの major には上げますが
 * （css-what のように修正が新 major にしか無い場合もあるため）、その先へは飛ばしません。
 * 以前からある override は人が確かめて入れたものなので触りません。
 *
 * 使い方: `node scripts/cap-security-overrides.mjs`
 * （比較元は `git show HEAD:pnpm-workspace.yaml`。書き換えたら
 *   呼び出し側で `pnpm install --lockfile-only` を流し直してください）
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENTRY = /^(\s+)(.+?):\s+(.+?)\s*$/;
const LOWER_BOUND_ONLY = /^(['"]?)>=\s*(\d+\.\d+\.\d+)\1$/;

/** `overrides:` ブロックの各行を { index, key, value, indent } で返します。 */
function overrideLines(lines) {
  const start = lines.findIndex((line) => /^overrides:\s*$/.test(line));
  if (start < 0) return [];
  const entries = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "" || line.trimStart().startsWith("#")) continue;
    // インデントの無い行で overrides ブロックは終わりです。
    if (!/^\s/.test(line)) break;
    const m = ENTRY.exec(line);
    if (!m) continue;
    entries.push({ index: i, indent: m[1], key: m[2], value: m[3] });
  }
  return entries;
}

/**
 * before に無く after で足された override のうち、下限だけのものを `^` にします。
 * @returns {{ yaml: string, capped: { key: string, from: string, to: string }[] }}
 */
export function capNewOverrides(beforeYaml, afterYaml) {
  const known = new Set(overrideLines(beforeYaml.split("\n")).map((e) => e.key));
  const lines = afterYaml.split("\n");
  const capped = [];
  for (const entry of overrideLines(lines)) {
    if (known.has(entry.key)) continue;
    const m = LOWER_BOUND_ONLY.exec(entry.value);
    if (!m) continue;
    const to = `^${m[2]}`;
    lines[entry.index] = `${entry.indent}${entry.key}: ${to}`;
    capped.push({ key: entry.key, from: entry.value, to });
  }
  return { yaml: lines.join("\n"), capped };
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const file = path.join(root, "pnpm-workspace.yaml");
  const before = execFileSync("git", ["show", "HEAD:pnpm-workspace.yaml"], {
    cwd: root,
    encoding: "utf8",
  });
  const { yaml, capped } = capNewOverrides(before, fs.readFileSync(file, "utf8"));
  if (capped.length === 0) {
    console.log("新しく足された下限だけの override はありません。");
  } else {
    fs.writeFileSync(file, yaml);
    for (const c of capped) console.log(`major を固定: ${c.key}: ${c.from} → ${c.to}`);
  }
}
