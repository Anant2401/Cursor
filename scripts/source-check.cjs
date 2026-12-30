#!/usr/bin/env node
/**
 * Weekly source check. Downloads each official source listed in
 * data-sources/sources.json, compares its SHA-256 with the last run,
 * and writes data-sources/CHANGES.md. It never edits DB/ files.
 * A person reviews the changed sources and updates the JSON.
 */
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const CFG = path.join(ROOT, "data-sources", "sources.json");
const MANIFEST = path.join(ROOT, "data-sources", "manifest.json");
const REPORT = path.join(ROOT, "data-sources", "CHANGES.md");

async function fetchOne(src) {
  const res = await fetch(src.url, {
    headers: { "User-Agent": "PehchaanSourceCheck/1.0 (+https://pehchaancareers.in)" },
    redirect: "follow",
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  return { sha256: crypto.createHash("sha256").update(buf).digest("hex"), bytes: buf.length };
}

(async () => {
  const cfg = JSON.parse(fs.readFileSync(CFG, "utf8"));
  const prev = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
  const next = {};
  const lines = [`# Source check, ${new Date().toISOString().slice(0, 10)}`, "", "Review changed sources, then update the JSON named in each row.", ""];
  let changed = 0, failed = 0;

  for (const src of cfg.sources) {
    try {
      const now = await fetchOne(src);
      next[src.id] = { ...now, checked: new Date().toISOString() };
      const before = prev[src.id]?.sha256;
      let status;
      if (!before) status = "NEW (first check)";
      else if (before !== now.sha256) { status = "CHANGED"; changed++; }
      else status = "unchanged";
      lines.push(`- **${src.id}** (${src.group}): ${status}. Feeds \`${src.feeds}\`. [Source](${src.url})`);
    } catch (e) {
      failed++;
      if (prev[src.id]) next[src.id] = prev[src.id];
      lines.push(`- **${src.id}**: FAILED (${e.message}). Check the link by hand. [Source](${src.url})`);
    }
  }

  fs.writeFileSync(MANIFEST, JSON.stringify(next, null, 2) + "\n");
  fs.writeFileSync(REPORT, lines.join("\n") + "\n");
  console.log(`changed=${changed} failed=${failed}`);
})();
