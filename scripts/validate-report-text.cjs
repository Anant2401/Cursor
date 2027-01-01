/** Report words and inspiring lines: both languages, a source for each line, footer on every tool. */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), bad = [], DEV = /[\u0900-\u097F]/;
const I = require("../assets/pehchaan_inspire.js"), T = require("../assets/pehchaan_report_text.js");
const read = (p) => fs.readFileSync(path.join(R, p), "utf8");
const lib = JSON.parse(read("DB/pehchaan_quotes.json")), lives = JSON.parse(read("DB/pehchaan_life_stories.json")).items, ids = new Set(), ens = new Set();
lib.items.forEach((x) => { if (!x.en || !DEV.test(x.hi || "") || !x.src || !(x.t || []).length) bad.push("quote " + x.id + " needs en, hi, src and t"); if (x.by && !lib.meta.by[x.by]) bad.push("unknown person in " + x.id); if (ids.has(x.id) || ens.has(x.en)) bad.push("quote twice: " + x.id); ids.add(x.id); ens.add(x.en); });
lives.forEach((x) => { if (x.clues.length !== 6 || ![...x.clues, x.name, x.end].every((c) => c[0] && DEV.test(c[1])) || !x.src.length) bad.push("life story " + x.id + " needs 6 clues, both languages and src"); });
if (JSON.stringify(I.lives.map((x) => x.clues)) !== JSON.stringify(lives.map((x) => x.clues))) bad.push("run node scripts/build-quotes.cjs");
["exam", "second", "start", "money", "girls"].forEach((t) => { if (I.lines.filter((x) => x.t.includes(t)).length < 4) bad.push("too few lines for " + t); });
fs.readdirSync(path.join(R, "Tools")).filter((f) => f.endsWith(".html")).forEach((f) => { if (!read("Tools/" + f).includes("pehchaan_inspire.js")) bad.push(f + " has no inspiring line"); });
const exam = JSON.parse(read("DB/pehchaan_exam_data.json"));
exam.careers.forEach((c) => { if (!T.exam_careers[c.id]) bad.push("no Hindi name for exam career " + c.id); });
Object.keys(exam.career_guidance).forEach((k) => { if (!T.roadmap[k]) bad.push("no report steps for guidance " + k); if (/\b20(2[4-6])\b/.test(JSON.stringify(exam.career_guidance[k].phases))) bad.push("old year in guidance " + k); });
const ca = read("Tools/pehchaan_career_assessment.html"), at = ca.indexOf("var CAREERS = {"), names = (ca.slice(at, ca.indexOf("};", at)).match(/"[^"]+"/g) || []).map((s) => s.slice(1, -1));
if (names.length < 20) bad.push("could not read the careers of the assessment");
names.forEach((n) => { if (!T.careers[n]) bad.push("no Hindi name for career " + n); });
const plan = read("Tools/pehchaan_my_plan.html"); Object.keys(T.plan.goals).forEach((g) => { if (!new RegExp("\\b" + g + ":").test(plan)) bad.push("goal " + g + " not in My Plan"); ["10", "12", "col", "grad"].forEach((s) => { if (!(T.plan.p[g] && T.plan.p[g][s] && T.plan.p[g][s].length === 2)) bad.push("no Hindi plan for " + g + " " + s); }); });
const has = (o, k, w) => { if (!o[k]) bad.push("no Hindi for " + w + " " + k); };
JSON.parse(read("DB/pehchaan_career_roi_reality_bridge_data.json")).careers.forEach((c) => has(T.roi.careers, c.id, "ROI career"));
JSON.parse(read("DB/pehchaan_plan_b_strategy_builder_data.json")).exams.forEach((e) => { has(T.planb.exams, e.id, "Plan B exam"); e.hidden_skills.forEach((k) => has(T.planb.skills, k.skill, "Plan B skill")); });
JSON.parse(read("DB/pehchaan_scholarships.json")).schemes.forEach((s) => has(T.sch.amount, s.id, "scholarship"));
const tx = JSON.parse(read("DB/pehchaan_college_registry.json")).taxonomies; tx.streams.forEach((s) => has(T.college.streams, s.id, "stream")); tx.states.forEach((s) => has(T.college.states, s.id, "state"));
if (bad.length) { console.error("validate-report-text: " + bad.join("\n  ")); process.exit(1); }
console.log("validate-report-text: OK (" + lib.items.length + " inspiring lines, " + lives.length + " life stories, " + names.length + " assessment careers)");
