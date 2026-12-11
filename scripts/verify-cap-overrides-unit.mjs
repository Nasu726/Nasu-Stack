/** 週次の脆弱性修正で、audit --fix の override が major を飛び越えないことを固定します。 */
import { capNewOverrides } from "./cap-security-overrides.mjs";
import { createCheckHarness } from "./_check.mjs";

const { must, mustEq, report } = createCheckHarness();

const before = [
  "packages:",
  "  - apps/*",
  "",
  "overrides:",
  "  astro@<7.2.8: '>=7.2.8'",
  "  minimatch@>=10.0.0 <11.0.1: ^11.0.1",
  "",
].join("\n");

const after = [
  "packages:",
  "  - apps/*",
  "",
  "overrides:",
  "  astro@<7.2.8: '>=7.2.8'",
  "  cross-spawn@>=7.0.0 <7.1.1: '>=7.1.1'",
  "  css-what@>=2.0.0 <8.1.0: '>=8.1.0'",
  "  minimatch@>=10.0.0 <11.0.1: ^11.0.1",
  "  qs@>=6.14.2 <=6.15.3: ^6.16.0",
  "  sharp: '>=0.35.5 <0.36.0'",
  "",
].join("\n");

const { yaml, capped } = capNewOverrides(before, after);

must(
  "新しい下限だけの override は修正版の major に留める",
  yaml.includes("  cross-spawn@>=7.0.0 <7.1.1: ^7.1.1\n"),
  yaml.includes("  cross-spawn@>=7.0.0 <7.1.1: ^7.1.1\n") ? "" : yaml,
);
must(
  "修正が新しい major にしか無いときは、その major までは上げる",
  yaml.includes("  css-what@>=2.0.0 <8.1.0: ^8.1.0\n"),
);
must(
  "以前からある override には触らない",
  yaml.includes("  astro@<7.2.8: '>=7.2.8'\n"),
);
must(
  "既に上限のある値は書き換えない",
  yaml.includes("  qs@>=6.14.2 <=6.15.3: ^6.16.0\n") &&
    yaml.includes("  sharp: '>=0.35.5 <0.36.0'\n"),
);
mustEq("書き換えた件数", capped.length, 2);
must(
  "overrides の外は変えない",
  yaml.startsWith("packages:\n  - apps/*\n\noverrides:\n"),
);
mustEq(
  "新しい override が無ければ何もしない",
  capNewOverrides(before, before).capped.length,
  0,
);

process.exit(report().ok ? 0 : 1);
