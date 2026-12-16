#!/usr/bin/env node
// Structural gate for ai-business-studio: required surface + server seam
// guards. Runs first in `npm run verify`. Zero dependencies (stdlib only).
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failed = 0;

function ok(name, cond, detail = "") {
  console.log(`${cond ? "OK" : "FAIL"}  ${name}${detail ? ` - ${detail}` : ""}`);
  if (!cond) failed++;
}

// 1) required files (standard surface + product entrypoints)
const required = [
  "README.md",
  "LICENSE",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  ".editorconfig",
  ".nvmrc",
  ".gitattributes",
  ".gitignore",
  ".env.example",
  "package.json",
  "tsconfig.json",
  "vite.config.ts",
  "index.html",
  "src/client/App.tsx",
  "src/client/main.tsx",
  "src/server/index.js",
  "src/server/database.js",
  "scripts/verify-structure.mjs",
  "docs/README.md",
  "docs/architecture/ARCHITECTURE.md",
  "docs/operations/backlog.md",
  "docs/operations/verification.md",
  "docs/operations/env-baseline.md",
  "docs/operations/aiox-runtime.md",
  "docs/reports/README.md",
];
for (const rel of required) {
  ok(`exists ${rel}`, fs.existsSync(path.join(root, rel)));
}

// 2) server seam guards (S3, 2026-12-13): importing database.js must not
// open the default DB; the main wrapper in index.js creates it instead.
const databaseJs = fs.readFileSync(path.join(root, "src/server/database.js"), "utf8");
ok("database.js has no import side-effect (no `export const db`)", !databaseJs.includes("export const db"));

const indexJs = fs.readFileSync(path.join(root, "src/server/index.js"), "utf8");
ok("index.js main wrapper creates DB via createDb()", indexJs.includes("const db = createDb()"));
ok("index.js exports injectable createApp(database, ...)", /export function createApp\(database/.test(indexJs));

// 3) verify chain: structure runs first, then tests, then build
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const verify = pkg.scripts?.verify || "";
ok(
  "package.json verify chains structure -> test -> build",
  verify.startsWith("node scripts/verify-structure.mjs") && verify.includes("npm test") && verify.includes("npm run build"),
  verify,
);

// 4) relative links in docs/README.md must resolve (dead-link guard: the
//    index must never link a file removed from the public tree)
const docsIndexPath = path.join(root, "docs/README.md");
if (fs.existsSync(docsIndexPath)) {
  const docsIndex = fs.readFileSync(docsIndexPath, "utf8");
  const linkRe = /\]\(([^)\s]+)\)/g;
  let m;
  while ((m = linkRe.exec(docsIndex)) !== null) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/i.test(target)) continue;
    const rel = target.split("#")[0];
    if (!rel) continue;
    ok(
      `docs/README.md link resolves: ${target}`,
      fs.existsSync(path.join(root, "docs", rel))
    );
  }
}

if (failed) {
  console.log(`\nFAIL: ${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nALL OK");
