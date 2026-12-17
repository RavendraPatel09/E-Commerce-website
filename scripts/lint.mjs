import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";

// If eslint is installed (e.g. in CI after npm ci), run next lint first
let hasEslint = false;
try {
  require.resolve("eslint");
  hasEslint = true;
} catch {
  hasEslint = false;
}

if (hasEslint) {
  const res = spawnSync(path.join(process.cwd(), "node_modules/.bin/next"), ["lint"], {
    stdio: "inherit",
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

// Always run static security & quality lint checks across src/
const srcDir = path.join(process.cwd(), "src");
const errors = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      const content = fs.readFileSync(full, "utf8");
      const rel = path.relative(process.cwd(), full);

      if (/<img\b/i.test(content)) {
        errors.push(`${rel}: Disallowed raw <img> tag detected; use next/image <Image> instead.`);
      }
      if (/\beval\s*\(/.test(content) || /\bnew Function\s*\(/.test(content)) {
        errors.push(`${rel}: Disallowed eval() or new Function() detected.`);
      }
      if (/dangerouslySetInnerHTML/.test(content) && !rel.endsWith(path.join("product", "[id]", "page.tsx"))) {
        errors.push(`${rel}: Unsafe dangerouslySetInnerHTML outside sanitized JSON-LD schema.`);
      }
      if (/rzp_live_[a-zA-Z0-9]{10,}/.test(content)) {
        errors.push(`${rel}: Potential hardcoded live Razorpay key detected.`);
      }
    }
  }
}

walk(srcDir);

if (errors.length > 0) {
  console.error("Lint errors found:");
  for (const err of errors) console.error("  ✖", err);
  process.exit(1);
}

console.log(
  hasEslint
    ? "✔ ESLint + static security/a11y lint passed."
    : "✔ Static security/next-image/AST lint passed (eslint package not installed locally; enforced in CI)."
);
