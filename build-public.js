/*
 * build-public.js
 * ----------------
 * Source of truth (local only): index.admin.html  — full version with the admin dashboard.
 * Output (public / pushed to GitHub): index.html — same site, admin dashboard and
 * credentials completely removed.
 *
 * Usage:  node build-public.js
 */
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "index.admin.html");
const OUT = path.join(__dirname, "index.html");

if (!fs.existsSync(SRC)) {
  console.error("Missing index.admin.html — that is the editable local copy.");
  process.exit(1);
}

let html = fs.readFileSync(SRC, "utf8");
const before = html.length;

// 1) Drop the hardcoded admin username/salt/hash.
html = html.replace(/const ADM\s*=\s*\{[^}]*\}\s*;/, "const ADM = null;");

// 2) Never route #admin / #dashboard to the dashboard.
html = html.replace(
  /h\s*===\s*["']admin["']\s*\|\|\s*h\s*===\s*["']dashboard["']\s*\?\s*["']d["']\s*:\s*/,
  "",
);

// 3) Hide the "Admin" link in the site navbar.
html = html.replace(/\$\{[^{}]*href="#admin"[^{}]*\}/, "");

// ---- safety checks -------------------------------------------------------
const problems = [];
if (/salt:\s*["'][A-Za-z0-9+/=]{10,}["']/.test(html)) problems.push("salt left in output");
if (/hash:\s*["'][A-Za-z0-9+/=]{20,}["']/.test(html)) problems.push("hash left in output");
if (/const ADM\s*=\s*\{/.test(html)) problems.push("ADM credentials left in output");
if (html.includes('href="#admin"')) problems.push("#admin link left in output");
if (!html.includes("<title>")) problems.push("output looks broken (no <title>)");
if (!/const pubP\s*=/.test(html)) problems.push("output looks broken (script missing)");

if (problems.length) {
  console.error("BUILD FAILED:\n - " + problems.join("\n - "));
  process.exit(1);
}

fs.writeFileSync(OUT, html);
console.log(`index.html written from index.admin.html (${before} -> ${html.length} bytes)`);
console.log("admin credentials in public output: none");
