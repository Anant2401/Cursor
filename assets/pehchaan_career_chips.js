/** Turns career names in a result into links to Salary Explorer, with the starting pay from the one salary list. */
(function (root) {
  var ready = null;
  function get(u) { return fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function load() {
    return ready || (ready = Promise.all([get("../DB/pehchaan_career_names.json"), get("../DB/pehchaan_career_registry.json"), get("../DB/pehchaan_salary_explorer_data.json")]).then(function (r) {
      var pay = {}, out = {}, row = {};
      r[2].careers.forEach(function (c) { pay[c.id] = c; });
      r[1].careers.forEach(function (c) { row[c.canonical_id] = c; });
      Object.keys(r[0].names).forEach(function (n) { var g = row[r[0].names[n]]; if (g && pay[g.salary_explorer_id]) out[n] = { id: g.canonical_id, pay: pay[g.salary_explorer_id].entryLPA }; });
      return out;
    }));
  }
  /** Links every element matching selector inside box. Without the data the names stay plain text. */
  function link(box, selector, from) {
    return load().then(function (map) {
      box.querySelectorAll(selector).forEach(function (e) {
        var n = (e.dataset.career || e.textContent).trim(), m = map[n];
        if (!m || e.querySelector("a")) return;
        var a = document.createElement("a");
        a.href = "pehchaan_salary_explorer.html?career=" + encodeURIComponent(m.id) + "&from=" + encodeURIComponent(from);
        a.style.cssText = "color:inherit;text-decoration:none;display:block;min-height:24px";
        a.innerHTML = e.innerHTML;
        var s = document.createElement("span"); s.style.cssText = "display:block;font-size:12px;font-weight:400;margin-top:2px"; s.textContent = "₹" + m.pay + " lakh a year to start →";
        a.appendChild(s); e.textContent = ""; e.appendChild(a);
      });
    }).catch(function () {});
  }
  root.PehchaanCareerChips = { link: link };
})(window);
