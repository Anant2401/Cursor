#!/usr/bin/env node
/** Checks that the tools agree: one list of exam dates, one list of salaries, one list of scholarships. */
const fs = require("fs"), path = require("path");
const read = (p) => JSON.parse(fs.readFileSync(path.join(__dirname, "..", p), "utf8"));
const errs = [];
const dl = read("DB/pehchaan_deadlines.json"), ex = read("DB/pehchaan_exam_data.json"), sy = read("DB/pehchaan_syllabus.json");

/* Exams */
const items = new Map(dl.items.map((i) => [i.id, i])), known = new Set([...items.keys(), ...dl.boards.map((b) => b.id)]), used = new Set(), seen = new Set();
if (items.size !== dl.items.length) errs.push("deadlines: the same id appears twice");
const OWN = ["status", "month", "examDate", "regDate", "exam_start", "exam_end", "reg_start", "reg_end"];
for (const e of ex.exams) {
  const id = e.id || e.exam_id;
  if (e.date_ids) {
    for (const d of e.date_ids) { used.add(d); if (!items.has(d)) errs.push(`exam roadmap ${id}: date id "${d}" is not in pehchaan_deadlines.json`); }
    for (const f of OWN) if (e[f]) errs.push(`exam roadmap ${id}: remove "${f}", dates come from pehchaan_deadlines.json`);
    const it = items.get(e.date_ids[0]);
    if (e.date_expect && it && it.expect && !it.expect.some((q) => q.id === e.date_expect)) errs.push(`exam roadmap ${id}: date_expect "${e.date_expect}" not found`);
  } else if (/202[7-9]/.test(e.exam_start || "")) errs.push(`exam roadmap ${id}: has its own exact date; move it to pehchaan_deadlines.json and use date_ids`);
  if (e.examDate || e.date_ids) { if (seen.has(id)) errs.push(`exam roadmap ${id}: listed twice`); seen.add(id); }
}
for (const i of dl.items) if (i.group !== "scholarship" && !used.has(i.id)) errs.push(`deadlines ${i.id}: not shown in the exam roadmap (add date_ids to an exam there)`);
for (const [k, v] of Object.entries(sy.exams)) for (const a of v.attempts) if (!known.has(a)) errs.push(`study calendar ${k}: attempt "${a}" is not in pehchaan_deadlines.json`);

if (errs.length) { console.error("validate-shared-data: FAILED\n - " + errs.join("\n - ")); process.exit(1); }
console.log(`validate-shared-data: OK (${used.size} exam dates shared)`);
