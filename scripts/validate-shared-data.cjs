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

/* Salaries: only Salary Explorer holds career salaries */
const pay = require("../assets/pehchaan_salary.js");
const sal = new Map(read("DB/pehchaan_salary_explorer_data.json").careers.map((c) => [c.id, c])), reg = read("DB/pehchaan_career_registry.json").careers, regBy = new Map(reg.map((r) => [r.canonical_id, r]));
for (const c of sal.values()) if (!pay.bands(c)) errs.push(`salary explorer ${c.id}: salary range cannot be read`);
for (const c of read("DB/pehchaan_career_roi_reality_bridge_data.json").careers) {
  if (!sal.has(c.salary_explorer_id)) errs.push(`career roi ${c.id}: salary_explorer_id is missing`);
  if (Object.keys(c.salary || {}).some((k) => k !== "note")) errs.push(`career roi ${c.id}: remove its salary numbers, they come from Salary Explorer`);
  if (!reg.some((r) => r.roi_career_id === c.id)) errs.push(`career roi ${c.id}: not linked in the career registry`);
}
for (const c of read("DB/canonical/careers.json").careers) {
  const r = regBy.get(c.career_id), e = r && sal.get(r.salary_explorer_id);
  if (e && (c.salary_structure.fresher_avg !== e.entryLPA || c.salary_structure.tier_1_city !== e.midLPA)) errs.push(`canonical careers ${c.career_id}: salary differs from Salary Explorer`);
}
const walk = (o, f) => { if (o && typeof o === "object") { f(o); Object.values(o).forEach((v) => walk(v, f)); } };
walk(read("DB/pehchaan_plan_b_strategy_builder_data.json"), (o) => {
  if (!o.salary_explorer_id) return;
  const e = sal.get(o.salary_explorer_id);
  if (!e || !String(o.salary_range).includes("₹" + e.entryLPA + " LPA") || !String(o.salary_range).includes("₹" + e.midLPA + " LPA")) errs.push(`plan b "${o.title}": salary differs from Salary Explorer`);
});
/* Entry-level company jobs have their own city-wise pay, but must overlap the career's starting range */
for (const r of read("DB/pehchaan_private_sector_roles.json").roles) {
  const g = regBy.get(r.career_canonical_id), e = g && sal.get(g.salary_explorer_id);
  if (!e) continue;
  const a = pay.range(e.entryLPA), n = r.metro_map.flatMap((m) => pay.range(m.salary_fresher) || []);
  if (Math.max(...n) > a[1] * 1.5) errs.push(`private job ${r.private_role_id}: fresher pay is far above Salary Explorer`);
}

/* Scholarships: only pehchaan_scholarships.json describes them */
const sch = new Map(read("DB/pehchaan_scholarships.json").schemes.map((s) => [s.id, s]));
const useIds = (who, list) => (list || []).forEach((i) => { if (!sch.has(i)) errs.push(`${who}: scholarship "${i}" is not in pehchaan_scholarships.json`); });
for (const e of ex.exams) useIds(`exam roadmap ${e.id || e.exam_id}`, e.scholarship_ids);
for (const c of read("DB/pehchaan_career_roi_reality_bridge_data.json").careers) for (const p of c.education_paths) { useIds(`career roi ${c.id}/${p.id}`, p.scholarship_ids); if (p.financial_aid_ids) errs.push(`career roi ${c.id}/${p.id}: use scholarship_ids`); }
const fin = read("DB/pehchaan_financing_reality_data.json"); useIds("financing", fin.scholarship_ids); useIds("financing", fin.loan_ids);
const SAME = { sch_cg_postmatric: ["cg_postmatric"], sch_pmusp: ["pmusp"], sch_aicte: ["pragati", "saksham", "swanath"] };
for (const i of dl.items) if (i.group === "scholarship") {
  if (!SAME[i.id]) { errs.push(`deadlines ${i.id}: add it to SAME in scripts/validate-shared-data.cjs`); continue; }
  for (const k of SAME[i.id]) if ((sch.get(k) || {}).apply_end !== i.apply_end) errs.push(`deadlines ${i.id}: last date differs from scholarship "${k}"`);
}

/* Career names in Career Assessment and Stream Advisor */
const names = read("DB/pehchaan_career_names.json").names;
for (const [n, id] of Object.entries(names)) if (id && !(regBy.get(id) && sal.has(regBy.get(id).salary_explorer_id))) errs.push(`career names "${n}": "${id}" has no salary in the career list`);
const html = fs.readFileSync(path.join(__dirname, "..", "Tools/pehchaan_career_assessment.html"), "utf8"), block = /var CAREERS = (\{[\s\S]*?\n\});/.exec(html);
const shown = block ? Object.values(new Function("return " + block[1])()).flat() : [];
if (!shown.length) errs.push("career assessment: career list not found");
for (const v of Object.values(read("DB/pehchaan_stream_advisor_data.json").streamData)) shown.push(...v.careers);
for (const n of shown) if (!(n in names)) errs.push(`career names: add "${n}" to DB/pehchaan_career_names.json`);

if (errs.length) { console.error("validate-shared-data: FAILED\n - " + errs.join("\n - ")); process.exit(1); }
console.log(`validate-shared-data: OK (${used.size} exam dates, ${sal.size} salaries, ${sch.size} schemes, ${shown.length} career names agree)`);
