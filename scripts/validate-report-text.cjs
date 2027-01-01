/** Report words and inspiring lines: both languages, a source for each line, footer on every tool. */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), bad = [], DEV = /[\u0900-\u097F]/;
const I = require("../assets/pehchaan_inspire.js"), T = require("../assets/pehchaan_report_text.js");
const read = (p) => fs.readFileSync(path.join(R, p), "utf8");
I.lines.forEach((x, i) => { if (!x.en || !DEV.test(x.hi || "") || !x.src || !(x.t || []).length) bad.push("inspiring line " + i + " needs en, hi, src and t"); });
["exam", "second", "start", "money", "girls"].forEach((t) => { if (I.lines.filter((x) => x.t.includes(t)).length < 4) bad.push("too few lines for " + t); });
fs.readdirSync(path.join(R, "Tools")).filter((f) => f.endsWith(".html")).forEach((f) => { if (!read("Tools/" + f).includes("pehchaan_inspire.js")) bad.push(f + " has no inspiring line"); });
const exam = JSON.parse(read("DB/pehchaan_exam_data.json"));
exam.careers.forEach((c) => { if (!T.exam_careers[c.id]) bad.push("no Hindi name for exam career " + c.id); });
Object.keys(exam.career_guidance).forEach((k) => { if (!T.roadmap[k]) bad.push("no report steps for guidance " + k); if (/\b20(2[4-6])\b/.test(JSON.stringify(exam.career_guidance[k].phases))) bad.push("old year in guidance " + k); });
const ca = read("Tools/pehchaan_career_assessment.html"), at = ca.indexOf("var CAREERS = {"), names = (ca.slice(at, ca.indexOf("};", at)).match(/"[^"]+"/g) || []).map((s) => s.slice(1, -1));
if (names.length < 20) bad.push("could not read the careers of the assessment");
names.forEach((n) => { if (!T.careers[n]) bad.push("no Hindi name for career " + n); });
const plan = read("Tools/pehchaan_my_plan.html"); Object.keys(T.plan.goals).forEach((g) => { if (!new RegExp("\\b" + g + ":").test(plan)) bad.push("goal " + g + " not in My Plan"); ["10", "12", "col", "grad"].forEach((s) => { if (!(T.plan.p[g] && T.plan.p[g][s] && T.plan.p[g][s].length === 2)) bad.push("no Hindi plan for " + g + " " + s); }); });
if (bad.length) { console.error("validate-report-text: " + bad.join("\n  ")); process.exit(1); }
console.log("validate-report-text: OK (" + I.lines.length + " inspiring lines, " + names.length + " assessment careers)");
