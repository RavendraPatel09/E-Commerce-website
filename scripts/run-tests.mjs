import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const rootDir = process.cwd();
const outDir = path.join(rootDir, ".test-dist");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

// Compile src/lib, src/app/api, and tests/ into .test-dist/ using local TypeScript
const filesToCompile = [];
function collectTsFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTsFiles(full);
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) {
      filesToCompile.push(full);
    }
  }
}

const cliArgs = process.argv.slice(2);
collectTsFiles(path.join(rootDir, "src", "lib"));
collectTsFiles(path.join(rootDir, "src", "app", "api"));
if (fs.existsSync(path.join(rootDir, "src", "app", "sitemap.ts"))) {
  filesToCompile.push(path.join(rootDir, "src", "app", "sitemap.ts"));
}
if (fs.existsSync(path.join(rootDir, "src", "app", "robots.ts"))) {
  filesToCompile.push(path.join(rootDir, "src", "app", "robots.ts"));
}

if (cliArgs.length > 0) {
  for (const f of cliArgs) {
    const resolved = path.resolve(rootDir, f);
    if (fs.existsSync(resolved)) filesToCompile.push(resolved);
  }
} else {
  collectTsFiles(path.join(rootDir, "tests"));
}

const compilerOptions = {
  module: ts.ModuleKind.CommonJS,
  target: ts.ScriptTarget.ES2022,
  moduleResolution: ts.ModuleResolutionKind.Node10,
  esModuleInterop: true,
  allowSyntheticDefaultImports: true,
  resolveJsonModule: true,
  skipLibCheck: true,
  jsx: ts.JsxEmit.ReactJSX,
  outDir,
  rootDir,
  baseUrl: rootDir,
  paths: { "@/*": ["src/*"] },
};

const program = ts.createProgram(filesToCompile, compilerOptions);
const emitResult = program.emit();

// Rewrite `@/` aliases in emitted CJS files to relative paths inside .test-dist/
function rewriteAliases(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) rewriteAliases(full);
    else if (entry.name.endsWith(".js")) {
      let code = fs.readFileSync(full, "utf8");
      if (code.includes('"@/') || code.includes("'@/")) {
        const relToSrc = path.relative(path.dirname(full), path.join(outDir, "src")).replace(/\\/g, "/") || ".";
        code = code.replace(/(["'])@\//g, `$1${relToSrc}/`);
        fs.writeFileSync(full, code, "utf8");
      }
    }
  }
}
rewriteAliases(outDir);

if (emitResult.diagnostics.length > 0) {
  for (const d of emitResult.diagnostics) {
    if (d.category === ts.DiagnosticCategory.Error) {
      const msg = ts.flattenDiagnosticMessageText(d.messageText, "\n");
      console.error(d.file ? `${d.file.fileName}: ${msg}` : msg);
    }
  }
}

const testJsFiles = [];
const testsOutDir = path.join(outDir, "tests");
if (fs.existsSync(testsOutDir)) {
  for (const f of fs.readdirSync(testsOutDir)) {
    if (f.endsWith(".test.js")) testJsFiles.push(path.join(testsOutDir, f));
  }
}

if (testJsFiles.length === 0) {
  console.error("No compiled test files found in", testsOutDir);
  process.exit(1);
}

const res = spawnSync(process.execPath, ["--test", ...testJsFiles], { stdio: "inherit" });
process.exit(res.status ?? 1);
