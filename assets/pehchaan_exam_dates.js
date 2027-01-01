/**
 * Puts exam dates from the one shared list (DB/pehchaan_deadlines.json) on exam records.
 * An exam with date_ids: ["jee27s1"] gets its dates from that item, so no tool keeps its own copy.
 */
(function (root) {
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function d(s) { var p = s.split("-"); return { y: +p[0], m: MON[+p[1] - 1], d: +p[2] }; }
  function span(a, b) {
    var x = d(a), y = d(b || a);
    if (a === (b || a)) return x.d + " " + x.m + " " + x.y;
    if (x.y !== y.y) return x.d + " " + x.m + " " + x.y + " – " + y.d + " " + y.m + " " + y.y;
    return x.m === y.m ? x.d + "–" + y.d + " " + x.m + " " + x.y : x.d + " " + x.m + " – " + y.d + " " + y.m + " " + x.y;
  }
  function fill(e, it, checked, today) {
    var x = null;
    (it.expect || []).forEach(function (q) { if (!x && (!e.date_expect || q.id === e.date_expect)) x = q; });
    e.last_verified = checked;
    e.date_note = it.note || "";
    if (it.exam_start) {
      e.exam_start = it.exam_start; e.exam_end = it.exam_end || it.exam_start;
      e.examDate = span(it.exam_start, it.exam_end) + (it.confidence === "tentative" ? " (tentative)" : "");
      e.month = d(it.exam_start).m + " " + d(it.exam_start).y;
    } else if (x) {
      e.month = d(x.date).m + " " + d(x.date).y;
      e.examDate = "Around " + e.month + " (our estimate). " + x.last_en;
      e.exam_start = x.date; e.exam_end = x.date; e.date_estimate = true;
    } else { e.month = "Date awaited"; e.examDate = it.exam_text || "Not announced"; e.date_awaited = true; }
    if (it.apply_start && it.apply_end) { e.reg_start = it.apply_start; e.reg_end = it.apply_end; }
    e.regDate = it.apply_end
      ? (it.apply_end < today ? "Closed (" : "") + (it.apply_start ? span(it.apply_start, it.apply_end) : "until " + span(it.apply_end)) + (it.apply_end < today ? ")" : "")
      : it.apply_text || "Closed";
    return e;
  }
  /** Fills every exam that has date_ids. Without the list, those exams point to the official website. */
  function apply(exams, list, todayIso) {
    var by = {}, today = todayIso || new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    ((list && list.items) || []).forEach(function (i) { by[i.id] = i; });
    (exams || []).forEach(function (e) {
      if (!e || !e.date_ids) return;
      var it = by[e.date_ids[0]];
      if (it) fill(e, it, list.meta && list.meta.last_checked, today);
      else { e.month = "See website"; e.examDate = "Dates could not load. Please check the official website."; e.regDate = "Check the official website"; e.date_awaited = true; }
    });
    return exams;
  }
  root.PehchaanExamDates = { apply: apply, span: span };
  if (typeof module !== "undefined" && module.exports) module.exports = root.PehchaanExamDates;
})(typeof window !== "undefined" ? window : globalThis);
