/** Search basics for every page in sitemap.xml: one clear title, description, h1, canonical, working language pair, a link from another page. Add --live to also open each page on the website, and --old to list pages not changed for 45 days. */
const fs = require("fs"), path = require("path"), cp = require("child_process"), R = path.join(__dirname, ".."), U = "https://pehchaancareers.in/";
const bad = [], note = [], titles = {}, live = process.argv.includes("--live"), old = process.argv.includes("--old");
const file = (u) => { const p = u.slice(U.length).split(/[?#]/)[0]; return !p || p.endsWith("/") ? p + "index.html" : p; };
const map = fs.readFileSync(path.join(R, "sitemap.xml"), "utf8"), urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.pdf$/.test(u));
const walk = (d) => fs.readdirSync(path.join(R, d), { withFileTypes: true }).flatMap((e) => /^(\.|node_modules|data-sources|docs|Presentation)/.test(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : []);
const linked = new Set(), all = walk(".");
all.forEach((f) => { for (const m of fs.readFileSync(path.join(R, f), "utf8").matchAll(/href="([^"#?]+\.html)/g)) if (!/^https?:/.test(m[1])) { const t = path.normalize(path.join(path.dirname(f), m[1])); if (t !== path.normalize(f)) linked.add(t); } });
if (new Set(urls).size !== urls.length) bad.push("the same page is twice in sitemap.xml");
urls.forEach((u) => {
  const f = file(u), p = path.join(R, f); if (!fs.existsSync(p)) return bad.push(f + " is in sitemap.xml but does not exist");
  const s = fs.readFileSync(p, "utf8"), one = (r) => (s.match(r) || [])[1], t = one(/<title>([^<]*)<\/title>/), d = one(/<meta\s+name="description"\s+content="([^"]*)"/);
  if (!t) bad.push(f + " has no title"); else { if (titles[t]) bad.push(f + " has the same title as " + titles[t]); titles[t] = f; }
  if (!d) bad.push(f + " has no description"); else if (d.length < 50) note.push(f + ": very short description");
  if (!/<h1[\s>]/.test(s)) bad.push(f + " has no h1"); if (/name="robots"[^>]*noindex/.test(s)) bad.push(f + " is hidden from search but is in sitemap.xml");
  const c = one(/<link rel="canonical" href="([^"]+)"/); if (!c) bad.push(f + " has no canonical link"); else if (file(c) !== f) bad.push(f + " has a canonical link to " + c);
  [...s.matchAll(/hreflang="(en|hi)" href="([^"]+)"/g)].forEach((m) => { const g = path.join(R, file(m[2])); if (!fs.existsSync(g) || !fs.readFileSync(g, "utf8").includes('hreflang="' + (m[1] === "en" ? "hi" : "en") + '"')) bad.push(f + ": language link does not point back from " + m[2]); });
  if (f !== "index.html" && !linked.has(path.normalize(f))) bad.push(f + " has no link from any other page");
  if (old) { const g = cp.execSync(`git log -1 --format=%cs -- "${f}"`, { cwd: R }).toString().trim(), n = Math.floor((Date.now() - new Date(g)) / 864e5); if (n > 45) note.push(f + ": not changed for " + n + " days"); }
});
all.filter((f) => /^(hi\/)?guides\//.test(f) && !urls.some((u) => file(u) === f) && !/noindex/.test(fs.readFileSync(path.join(R, f), "utf8"))).forEach((f) => bad.push(f + " is not in sitemap.xml"));
(async () => {
  if (live) for (const u of urls) { try { const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(20000) }); if (r.status !== 200) bad.push(u + " answered " + r.status); } catch (e) { bad.push(u + " did not open"); } }
  note.forEach((x) => console.log("note: " + x));
  if (bad.length) { console.error("validate-search: " + bad.join("\n  ")); process.exit(1); }
  console.log("validate-search: OK (" + urls.length + " pages" + (live ? ", all open on the website" : "") + ")");
})();
