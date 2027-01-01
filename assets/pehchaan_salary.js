/**
 * One salary list for the whole site: DB/pehchaan_salary_explorer_data.json.
 * Other tools turn its ranges ("3–8", in lakh a year) into the numbers or words they need here.
 */
(function (root) {
  function range(text) {
    var n = (String(text || "").match(/\d+(\.\d+)?/g) || []).map(Number);
    return n.length ? [n[0], n[1] === undefined ? n[0] : n[1]] : null;
  }
  /** Most people start nearer the low end, so "typical" is 40% of the way up, not the middle. */
  function typical(r) { return r[0] + (r[1] - r[0]) * 0.4; }
  /** Yearly rupees for year 1, 3 and 5. Year 1 = starting range, year 5 = mid-career range, year 3 = halfway. */
  function bands(c) {
    var a = range(c && c.entryLPA), b = range(c && c.midLPA);
    if (!a || !b) return null;
    var one = { low: a[0], mid: typical(a), high: a[1] }, five = { low: b[0], mid: typical(b), high: b[1] }, out = {};
    ["low", "mid", "high"].forEach(function (k) {
      out["year_1_" + k] = Math.round(one[k] * 1e5);
      out["year_3_" + k] = Math.round((one[k] + five[k]) / 2 * 1e5);
      out["year_5_" + k] = Math.round(five[k] * 1e5);
    });
    return out;
  }
  function startText(c) { return c && c.entryLPA ? "₹" + c.entryLPA + " lakh a year to start" : ""; }
  root.PehchaanSalary = { range: range, typical: typical, bands: bands, startText: startText };
  if (typeof module !== "undefined" && module.exports) module.exports = root.PehchaanSalary;
})(typeof window !== "undefined" ? window : globalThis);
