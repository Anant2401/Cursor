/**
 * Works out an exam's status from its dates, so a finished exam never shows as "Upcoming".
 * Uses ISO fields (reg_start, reg_end, exam_start, exam_end) when present,
 * otherwise reads the display text (examDate, regDate). Unreadable dates return "check".
 */
(function (root) {
  var MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  var DAY = 86400000;

  /** Today's date in India, as UTC midnight. */
  function todayIST(now) {
    var t = new Date((now ? now.getTime() : Date.now()) + 19800000);
    return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  }
  function iso(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null;
  }
  /** Last and first date named in text such as "Jan 21–29, 2026" or "May–Jun 2026". */
  function range(text) {
    var s = String(text || "");
    var re = /(20\d{2})(?:[–-](\d{2})(?!\d))?/g;
    var m, from = 0, start = null, end = null;
    while ((m = re.exec(s))) {
      var year = +m[1];
      var part = s.slice(from, m.index);
      from = re.lastIndex;
      var toks = [], t, mr = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*(\d{1,2})?(?:\s*[–-]\s*(\d{1,2})(?!\d))?/gi;
      while ((t = mr.exec(part))) toks.push(t);
      var a, b;
      if (toks.length) {
        var f = toks[0], l = toks[toks.length - 1];
        var fm = MONTHS[f[1].toLowerCase()], lm = MONTHS[l[1].toLowerCase()];
        a = Date.UTC(fm > lm ? year - 1 : year, fm, f[2] ? +f[2] : 1);
        var ld = l[3] || l[2];
        b = ld ? Date.UTC(year, lm, +ld) : Date.UTC(year, lm + 1, 0);
      } else {
        a = Date.UTC(year, 0, 1);
        b = Date.UTC(m[2] ? 2000 + +m[2] : year, 11, 31);
      }
      if (start === null || a < start) start = a;
      if (end === null || b > end) end = b;
    }
    return end === null ? null : { start: start, end: end };
  }
  function derive(e, now) {
    var today = todayIST(now);
    var exact = iso(e.exam_start) !== null;
    var ex = exact
      ? { start: iso(e.exam_start), end: iso(e.exam_end) || iso(e.exam_start) }
      : range(e.examDate);
    var rs = iso(e.reg_start), re = iso(e.reg_end);
    // "Register now" is shown only for exact, checked dates; never for expected ones.
    if (rs !== null && re !== null && today >= rs && today <= re) return "urgent";
    if (!ex) return "check";
    if (today > ex.end) return "done";
    // A loose window ("2026", "Nov–Dec 2026") that has already begun tells a student nothing.
    if (!exact && today >= ex.start) return "check";
    if (ex.start - today <= 45 * DAY && ex.end - ex.start <= 100 * DAY) return "soon";
    return new Date(ex.start).getUTCFullYear() > new Date(today).getUTCFullYear() ? "future" : "upcoming";
  }
  function label(e, status) {
    var y = /20\d{2}/.exec(String(e.examDate || ""));
    return {
      urgent: "Register Now", soon: "Exam Soon", upcoming: "Upcoming",
      future: y ? y[0] : "Later", done: "Listed dates passed", check: "Check official site"
    }[status] || "Upcoming";
  }
  var api = { derive: derive, label: label, range: range, todayIST: todayIST, iso: iso, DAY: DAY };
  root.PehchaanExamStatus = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
