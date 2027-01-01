/**
 * Puts this quarter's lines and the life stories into assets/pehchaan_inspire.js, so pages stay light.
 * Run after changing DB/pehchaan_quotes.json or DB/pehchaan_life_stories.json:  node scripts/build-quotes.cjs [YYYY-MM-DD]
 */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), F = path.join(R, "assets/pehchaan_inspire.js");
const lib = JSON.parse(fs.readFileSync(path.join(R, "DB/pehchaan_quotes.json"), "utf8")), lives = JSON.parse(fs.readFileSync(path.join(R, "DB/pehchaan_life_stories.json"), "utf8")).items;
const d = new Date(process.argv[2] || Date.now()), q = d.getUTCFullYear() * 4 + Math.floor(d.getUTCMonth() / 3), PER = 72;
const by = lib.meta.by, show = (x, n) => { const s = x[n ? "hi" : "en"]; return !x.by ? s : x.kind === "quote" ? "“" + s + "” " + by[x.by][n] : s + " " + by[x.by][n] + " " + x.ref; };
/* Mix the books, then take the next 72 each quarter. True stories are in every quarter. */
const groups = {}; lib.items.filter((x) => x.by).forEach((x) => (groups[x.by] = groups[x.by] || []).push(x));
const mixed = Object.values(groups).flatMap((g) => g.map((x, i) => [(i + .5) / g.length, x])).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
const pick = []; for (let i = 0; i < Math.min(PER, mixed.length); i++) pick.push(mixed[((q - 2027 * 4 + 4000) * PER + i) % mixed.length]);
const base = lib.items.filter((x) => !x.by), out = []; let b = 0;
pick.forEach((x, i) => { if (i % 2 === 0 && b < base.length) out.push(base[b++]); out.push(x); }); while (b < base.length) out.push(base[b++]);
const js = "/*DATA*/\n  var L = [\n" + out.map((x) => "  " + JSON.stringify({ t: x.t, en: show(x, 0), hi: show(x, 1) })).join(",\n") + "\n  ];\n  var LIVES = [\n" + lives.map((x) => "  " + JSON.stringify({ id: x.id, name: x.name, clues: x.clues, end: x.end })).join(",\n") + "\n  ];\n  /*END*/";
const s = fs.readFileSync(F, "utf8"), a = s.indexOf("/*DATA*/"), z = s.indexOf("/*END*/"); if (a < 0 || z < a) throw new Error("markers missing");
fs.writeFileSync(F, s.slice(0, a) + js + s.slice(z + 7)); console.log("build-quotes: " + out.length + " lines and " + lives.length + " life stories on the website, " + lib.items.length + " lines in the library");
