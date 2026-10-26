
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const IGNORE_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "dist",
  "build",
  "coverage",
  ".vercel",
]);

const EXTENSIONS = new Set([
  ".ts", ".tsx", ".js", ".jsx",
  ".mjs", ".cjs", ".json", ".css",
  ".scss", ".html", ".md",
]);

// Build the search patterns without embedding the corrupted
// character sequences directly in this diagnostic script.
const patterns = [
  {
    name: "Possible currency encoding corruption",
    regex: new RegExp("â" + "‚¦|Ã¢" + "â€šÂ¦", "g"),
  },
  {
    name: "Possible arrow encoding corruption",
    regex: new RegExp("â" + "(?:†|‡)", "g"),
  },
  {
    name: "Possible emoji/symbol encoding corruption",
    regex: new RegExp("â" + "(?:œ|˜|š)|ð" + "Ÿ|Â(?:©|®)", "g"),
  },
  {
    name: "Unicode replacement character",
    regex: /\uFFFD/g,
  },
];

const findings = [];
let scanned = 0;

function inspectFile(filePath) {
  const relative = path.relative(ROOT, filePath);

  // Never report this diagnostic script itself.
  if (path.basename(filePath) === "diagnose-encoding.mjs") {
    return;
  }

  let content;

  try {
    content = fs.readFileSync(filePath, "utf8");
  } catch {
    return;
  }

  scanned++;

  content.split(/\r?\n/).forEach((line, index) => {
    for (const pattern of patterns) {
      pattern.regex.lastIndex = 0;

      if (pattern.regex.test(line)) {
        findings.push({
          file: relative,
          line: index + 1,
          issue: pattern.name,
          text: line.trim().slice(0, 200),
        });
      }
    }
  });
}

function walk(directory) {
  let entries;

  try {
    entries = fs.readdirSync(directory, {
      withFileTypes: true,
    });
  } catch {
    console.error(`Cannot read directory: ${directory}`);
    return;
  }

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (
        IGNORE_DIRS.has(entry.name) ||
        entry.name.startsWith(".")
      ) {
        continue;
      }

      walk(fullPath);
      continue;
    }

    if (EXTENSIONS.has(path.extname(entry.name))) {
      inspectFile(fullPath);
    }
  }
}

console.log("\nKwariHub encoding diagnosis");
console.log("============================\n");

walk(ROOT);

console.log(`Files scanned: ${scanned}`);
console.log(`Potential issues: ${findings.length}\n`);

if (findings.length === 0) {
  console.log("No matching corruption patterns found.");
} else {
  for (const item of findings) {
    console.log(`${item.file}:${item.line}`);
    console.log(`  Issue: ${item.issue}`);
    console.log(`  Text:  ${item.text}\n`);
  }
}

const reportPath = path.join(ROOT, "encoding-report.txt");

const report = [
  "KwariHub encoding diagnosis",
  `Files scanned: ${scanned}`,
  `Potential issues: ${findings.length}`,
  "",
  ...findings.flatMap((item) => [
    `${item.file}:${item.line}`,
    `Issue: ${item.issue}`,
    `Text: ${item.text}`,
    "",
  ]),
].join("\n");

fs.writeFileSync(reportPath, report, "utf8");

console.log(`Report saved to: ${reportPath}`);
console.log("No source files were modified.");
