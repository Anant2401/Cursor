/**
 * My Pehchaan report: one look for the PDF and print of every tool.
 * PehchaanReport.mount(box, { tag, name, build }) shows a "Save your result" card in box.
 * build(lang) returns (or promises) { tool, title, head, sub, parts: [...], steps: [...], file }.
 * Parts: { h, text } | { h, bars: [[name, percent]] } | { h, rows: [[left, right]] } | { h, table: [heads, rows, widths] }
 * Pages are drawn on a canvas, so Hindi letters join correctly in every PDF reader.
 */
(function (root) {
  var W = 1240, H = 1754, M = 76, CW = W - 2 * M, INK = "#1A1A2E", TEAL = "#085041", AMB = "#8A5200", GREY = "#475569", LINE = "#9DB8AE", F = 'Poppins,"Noto Sans Devanagari",sans-serif';
  var T = {
    en: { save: "Save your result", dh: ["Exam", "Form", "Exam date"], dt: "Dates to remember", nod: "No fixed dates in our list for this goal yet. Check the official website every month.", intro: "A short report to keep, print or show your parents. It has space for your own notes.", name: "Your name (optional)", lang: "Language", pdf: "Share as PDF", print: "Print", work: "Making your report…", done: "PDF saved on your device. You can attach it in WhatsApp.", fail: "The report could not be made. Please try again.", of: "{n}’s {t}", steps: "My next steps", notes: "My notes", ask: "Questions for my parents or teacher", made: "Made on {d}", page: "Page {p} of {n}", guide: "This is a guide, not a final decision. Check dates and rules on the official website." },
    hi: { save: "अपना नतीजा सेव करें", dh: ["परीक्षा", "फ़ॉर्म", "परीक्षा की तारीख"], dt: "याद रखने की तारीखें", nod: "इस लक्ष्य की पक्की तारीखें अभी हमारी सूची में नहीं हैं। हर महीने आधिकारिक वेबसाइट देखें।", intro: "छोटी रिपोर्ट, जिसे रख सकते हैं, प्रिंट कर सकते हैं या घर पर दिखा सकते हैं। इसमें लिखने की जगह भी है।", name: "आपका नाम (ज़रूरी नहीं)", lang: "भाषा", pdf: "PDF भेजें", print: "प्रिंट करें", work: "रिपोर्ट बन रही है…", done: "PDF आपके फ़ोन में सेव हो गई। इसे WhatsApp में जोड़ सकते हैं।", fail: "रिपोर्ट नहीं बन पाई। फिर कोशिश करें।", of: "{n}: {t}", steps: "मेरे अगले कदम", notes: "मेरे नोट्स", ask: "घर पर या टीचर से पूछने के सवाल", made: "तारीख: {d}", page: "पेज {p} / {n}", guide: "यह एक मदद है, आखिरी फ़ैसला नहीं। तारीख और नियम आधिकारिक वेबसाइट पर देख लें।" }
  };
  var MON = { en: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], hi: ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"] };
  function f(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  /** "2027-05-02" as "2 May 2027" or "2 मई 2027". */
  function date(iso, lang) { var p = iso.split("-"); return +p[2] + " " + MON[lang][+p[1] - 1] + " " + p[0]; }
  function today() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }

  function draw(R, lang, name, tag, total, out) {
    var L = T[lang], cv = draw.c = draw.c || document.createElement("canvas"), g, y, n = 0;
    cv.width = W; cv.height = H; g = cv.getContext("2d");
    function font(s, w) { g.font = (w || 400) + " " + s + "px " + F; }
    function wrap(s, mw) { var a = [], l = ""; String(s).split(" ").forEach(function (w) { var z = l ? l + " " + w : w; if (l && g.measureText(z).width > mw) { a.push(l); l = w; } else l = z; }); a.push(l); return a; }
    function high(s, size, w, mw, lh) { font(size, w); return wrap(s, mw).length * lh; }
    function text(s, x, size, w, col, mw, lh) { font(size, w); g.fillStyle = col; wrap(s, mw).forEach(function (l) { y += lh; g.fillText(l, x, y); }); }
    function one(s, x, yy, size, w, col, right) { font(size, w); g.fillStyle = col; var k = g.measureText(s).width; g.fillText(s, right ? x - k : x, yy); return k; }
    function rect(x, yy, w, h, col, fill) { if (fill) { g.fillStyle = fill; g.fillRect(x, yy, w, h); } if (col) { g.lineWidth = 2; g.strokeStyle = col; g.strokeRect(x, yy, w, h); } }
    function rule(x, yy, w) { g.lineWidth = 1.5; g.strokeStyle = "#94A3B8"; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); g.setLineDash([]); }
    function foot() {
      if (!n) return;
      var s = PehchaanInspire.pick(tag, n - 1)[lang]; font(21, 500); var ls = wrap(s, CW - 80), yy = H - 78 - ls.length * 32;
      rect(M, yy - 14, CW, 3, null, "#EF9F27"); g.fillStyle = TEAL; ls.forEach(function (l, i) { var k = g.measureText(l).width; g.fillText(l, (W - k) / 2, yy + 26 + i * 32); });
      one("pehchaancareers.in", M, H - 36, 17, 600, GREY); one(f(L.page, { p: n, n: total || n }), W - M, H - 36, 17, 400, GREY, true);
      font(16); var d = L.guide; g.fillStyle = GREY; g.fillText(d, (W - g.measureText(d).width) / 2, H - 36);
      if (out) out.push(cv.toDataURL("image/jpeg", .86));
    }
    var END = H - 190;
    function add() {
      foot(); n++; g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
      rect(M, 54, 62, 62, null, TEAL); g.fillStyle = "#EF9F27"; g.beginPath(); g.arc(M + 31, 92, 15, Math.PI, 0); g.fill(); g.strokeStyle = "#1D9E75"; g.lineWidth = 4; g.beginPath(); g.moveTo(M + 10, 110); g.lineTo(M + 31, 92); g.lineTo(M + 52, 110); g.stroke();
      one("Pehchaan Careers", M + 78, 84, 25, 700, TEAL); one("Aapki pehchaan, aapki raah", M + 78, 110, 17, 400, GREY);
      one(R.tool, W - M, 84, 21, 600, AMB, true); one(f(L.made, { d: date(today(), lang) }), W - M, 110, 17, 400, GREY, true);
      rect(M, 134, CW, 2, null, TEAL); y = 150;
    }
    function need(h) { if (y + h > END) add(); }
    function head(s, h) { need(h + 74); y += 24; text(s, M, 27, 700, TEAL, CW, 36); y += 10; }

    add(); y += 4;
    text(name ? f(L.of, { n: name, t: R.title }) : R.title.charAt(0).toUpperCase() + R.title.slice(1), M, 38, 700, TEAL, CW, 52);
    if (R.sub) text(R.sub, M, 21, 400, GREY, CW, 32);
    y += 18; var hh = high(R.head, 27, 600, CW - 56, 40) + (R.note ? high(R.note, 21, 400, CW - 56, 32) + 6 : 0) + 34, y0 = y;
    rect(M, y, CW, hh, null, "#EEF7F3"); rect(M, y, 8, hh, null, "#EF9F27"); y += 10; text(R.head, M + 32, 27, 600, TEAL, CW - 56, 40); if (R.note) { y += 6; text(R.note, M + 32, 21, 400, INK, CW - 56, 32); } y = y0 + hh + 4;

    (R.parts || []).forEach(function (p) {
      if (p.text) { head(p.h, high(p.text, 22, 400, CW, 34)); text(p.text, M, 22, 400, INK, CW, 34); }
      if (p.bars && p.bars.length) { head(p.h, p.bars.length * 42); p.bars.forEach(function (b) { one(b[0], M, y + 28, 21, 500, INK); rect(M + 380, y + 12, CW - 480, 20, null, "#E2EFE9"); rect(M + 380, y + 12, (CW - 480) * b[1] / 100, 20, null, "#1D9E75"); one(b[1] + "%", W - M, y + 29, 21, 600, TEAL, true); y += 42; }); }
      if (p.rows && p.rows.length) {
        head(p.h, 60); p.rows.forEach(function (r) { var rw = 400, lw = CW - rw - 24, a = high(r[0], 21, 600, lw, 31), b = high(r[1], 21, 400, rw, 31), h = Math.max(a, b) + 14; need(h); var s = y; rect(M, y, CW, 1.5, null, "#D1E8DF"); y += 4; text(r[0], M, 21, 600, INK, lw, 31); y = s + 4; text(r[1], W - M - rw, 21, 400, TEAL, rw, 31); y = s + h; });
      }
      if (p.table && p.table[1].length) {
        var hs = p.table[0], ws = p.table[2]; head(p.h, 140); var x = M; rect(M, y, CW, 44, null, "#EEF7F3"); hs.forEach(function (c, i) { one(c, x + 10, y + 30, 19, 600, TEAL); x += ws[i] * CW; }); y += 44;
        p.table[1].forEach(function (r) { var h = 0; r.forEach(function (c, i) { h = Math.max(h, high(c, 20, i ? 400 : 600, ws[i] * CW - 20, 29)); }); h += 18; need(h); var s = y, xx = M; r.forEach(function (c, i) { y = s + 4; text(c, xx + 10, 20, i ? 400 : 600, INK, ws[i] * CW - 20, 29); xx += ws[i] * CW; }); y = s + h; rect(M, y, CW, 1.5, null, "#D1E8DF"); });
      }
    });
    if (R.steps && R.steps.length) {
      var sh = 0; R.steps.forEach(function (s) { sh += high(s, 22, 400, CW - 100, 33) + 14; });
      need(sh + 90); y += 24; y0 = y; rect(M, y, CW, sh + 66, "#EF9F27"); y += 8; text(L.steps, M + 24, 25, 700, AMB, CW, 36); y += 6;
      R.steps.forEach(function (s) { g.lineWidth = 3; g.strokeStyle = TEAL; g.strokeRect(M + 24, y + 9, 24, 24); text(s, M + 66, 22, 400, INK, CW - 100, 33); y += 14; }); y = y0 + sh + 66;
    }
    /* Writing space takes whatever is left on the page. */
    if (END - y < 250) add(); y += 22; var bw = (CW - 20) / 2, bh = Math.min(END - y, 620);
    [L.notes, L.ask].forEach(function (s, i) { var x = M + i * (bw + 20); rect(x, y, bw, bh, LINE); one(s, x + 18, y + 38, 21, 600, TEAL); for (var q = y + 88; q < y + bh - 12; q += 46) rule(x + 18, q, bw - 36); });
    foot(); return n;
  }
  function pdf(cs) {
    var parts = [], len = 0, off = [], enc = new TextEncoder();
    function put(x) { var b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; }
    function obj(n, s) { off[n] = len; put(n + " 0 obj\n" + s + "\nendobj\n"); }
    put("%PDF-1.4\n"); obj(1, "<</Type/Catalog/Pages 2 0 R>>"); obj(2, "<</Type/Pages/Count " + cs.length + "/Kids[" + cs.map(function (c, i) { return (3 + i * 3) + " 0 R"; }).join(" ") + "]>>");
    cs.forEach(function (c, i) {
      var n = 3 + i * 3, s = atob(c.split(",")[1]), b = new Uint8Array(s.length), q = "q 595 0 0 842 0 0 cm /I Do Q"; for (var j = 0; j < s.length; j++) b[j] = s.charCodeAt(j);
      obj(n, "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I " + (n + 2) + " 0 R>>>>/Contents " + (n + 1) + " 0 R>>"); obj(n + 1, "<</Length " + q.length + ">>stream\n" + q + "\nendstream");
      off[n + 2] = len; put((n + 2) + " 0 obj\n<</Type/XObject/Subtype/Image/Width " + W + "/Height " + H + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + b.length + ">>stream\n"); put(b); put("\nendstream\nendobj\n");
    });
    var x = len, N = 3 + cs.length * 3; put("xref\n0 " + N + "\n0000000000 65535 f \n"); for (var k = 1; k < N; k++) put(("000000000" + off[k]).slice(-10) + " 00000 n \n"); put("trailer<</Size " + N + "/Root 1 0 R>>\nstartxref\n" + x + "\n%%EOF");
    return new Blob(parts, { type: "application/pdf" });
  }
  function fonts() { return Promise.all([400, 500, 600, 700].map(function (w) { return document.fonts ? document.fonts.load(w + " 24px Poppins", "पढ़ाई Aa") : 0; })).catch(function () {}); }
  function css() {
    if (document.getElementById("pr-css")) return; var s = document.createElement("style"); s.id = "pr-css";
    s.textContent = ".pr-card{background:#fff;border:1px solid #D1E8DF;border-top:4px solid #EF9F27;border-radius:16px;padding:20px;margin:16px 0}.pr-card h3{font-size:16px;color:#085041;margin:0 0 6px;text-transform:none;letter-spacing:0}.pr-card p{font-size:13px;line-height:1.7;color:#475569;margin:0}.pr-f{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}.pr-f label{display:block;font-size:12px;font-weight:600;color:#1A1A2E;margin-bottom:5px}.pr-f input,.pr-f select{width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border:1.5px solid #D1E8DF;border-radius:10px;font:400 15px Poppins,sans-serif;background:#fff;color:#1A1A2E}.pr-b{display:flex;gap:10px;flex-wrap:wrap}.pr-b button{min-height:46px;padding:10px 20px;border-radius:12px;border:1.5px solid #085041;font:600 14px Poppins,sans-serif;cursor:pointer;background:#fff;color:#085041}.pr-b .pr-go{background:#085041;color:#fff}.pr-b button:disabled{opacity:.6}.pr-card .pr-m{min-height:20px;margin-top:10px}#pr-pages{display:none}@media print{.pr-card{display:none!important}body.pr-print{margin:0!important;padding:0!important;background:#fff!important}body.pr-print::before,body.pr-print::after{display:none!important}body.pr-print>*{display:none!important}body.pr-print>#pr-pages{display:block!important}#pr-pages img{display:block;width:210mm;height:296.5mm;break-after:page}#pr-pages img:last-child{break-after:auto}}";
    document.head.appendChild(s);
  }
  function get(k) { try { return localStorage.getItem("pehchaan_report_" + k) || ""; } catch (e) { return ""; } }
  function set(k, v) { try { localStorage.setItem("pehchaan_report_" + k, v); } catch (e) {} }

  function mount(box, o) {
    css(); if (!box) return;
    var lang = get("lang") === "hi" ? "hi" : "en", nm = o.name === undefined ? get("name") : o.name;
    box.innerHTML = '<div class="pr-card notranslate" translate="no"><h3></h3><p class="pr-i"></p><div class="pr-f"><div><label></label><input type="text" maxlength="30" autocomplete="given-name"></div><div><label></label><select><option value="en">English</option><option value="hi">हिंदी</option></select></div></div><div class="pr-b"><button type="button" class="pr-go"></button><button type="button"></button></div><p class="pr-m" role="status"></p></div>';
    var c = box.firstChild, inp = c.querySelector("input"), sel = c.querySelector("select"), bs = c.querySelectorAll("button"), msg = c.querySelector(".pr-m"), lb = c.querySelectorAll("label");
    inp.id = "pr-name"; sel.id = "pr-lang"; lb[0].htmlFor = "pr-name"; lb[1].htmlFor = "pr-lang"; inp.value = nm || ""; sel.value = lang;
    function words() { var L = T[sel.value]; c.querySelector("h3").textContent = L.save; c.querySelector(".pr-i").textContent = L.intro; lb[0].textContent = L.name; lb[1].textContent = L.lang; bs[0].textContent = L.pdf; bs[1].textContent = L.print; msg.textContent = ""; }
    words(); sel.addEventListener("change", function () { set("lang", sel.value); words(); }); inp.addEventListener("input", function () { set("name", inp.value.trim()); });
    function run(job) {
      var L = T[sel.value]; msg.textContent = L.work; bs.forEach(function (b) { b.disabled = true; });
      fonts().then(function () { return o.build(sel.value); }).then(function (R) { var out = [], a = [R, sel.value, inp.value.trim(), o.tag]; draw.apply(null, a.concat(draw.apply(null, a.concat(0, null)), [out])); return job(out, R, L); })
        .catch(function (e) { if (root.console) console.error(e); msg.textContent = L.fail; }).then(function () { bs.forEach(function (b) { b.disabled = false; }); });
    }
    bs[0].addEventListener("click", function () { run(function (pg, R, L) {
      var blob = pdf(pg), fn = "Pehchaan-" + (R.file || "report") + ".pdf", file = null; try { file = new File([blob], fn, { type: "application/pdf" }); } catch (e) {}
      function dl() { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); msg.textContent = L.done; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: R.title }).then(function () { msg.textContent = ""; }, function (e) { if (e && e.name === "AbortError") msg.textContent = ""; else dl(); });
      dl();
    }); });
    bs[1].addEventListener("click", function () { run(function (pg) {
      var d = document.getElementById("pr-pages"); if (!d) { d = document.createElement("div"); d.id = "pr-pages"; document.body.appendChild(d); }
      d.innerHTML = "<style>@page{size:A4;margin:0}</style>" + pg.map(function (s) { return '<img alt="" src="' + s + '">'; }).join("");
      return Promise.all([].map.call(d.querySelectorAll("img"), function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(function () { msg.textContent = ""; document.body.classList.add("pr-print"); window.print(); });
    }); });
  }
  if (typeof window !== "undefined") window.addEventListener("afterprint", function () { if (document.body.classList.contains("pr-print")) { document.body.classList.remove("pr-print"); document.getElementById("pr-pages").innerHTML = ""; } });
  /** One row [name, form, exam] for an item of DB/pehchaan_deadlines.json. Returns null when it is over. */
  function dateRow(x, lang) {
    var t = today(), hi = lang === "hi", ae = x.apply_end, as = x.apply_start, form, exam, e = x.expect && x.expect[0];
    if (x.exam_end ? x.exam_end < t : !e && ae && ae < t) return null;
    form = ae && ae < t ? (hi ? "फ़ॉर्म बंद" : "Form closed") : as && as > t ? date(as, lang) + (ae ? (hi ? " से " : " to ") + date(ae, lang) : "") : ae ? (hi ? date(ae, lang) + " तक" : "Until " + date(ae, lang)) : x.exam_start && !/tentative/.test(x.confidence) ? "–" : (hi ? "घोषित नहीं" : "Not announced");
    exam = x.exam_start ? date(x.exam_start, lang) + (x.confidence === "tentative" ? (hi ? " (संभावित)" : " (tentative)") : "") : e ? (hi ? "करीब " : "Around ") + MON[lang][+e.date.slice(5, 7) - 1] + " " + e.date.slice(0, 4) + (hi ? " (हमारा अनुमान)" : " (our estimate)") : x.group === "sch" || /^sch_/.test(x.id) ? "–" : (hi ? "घोषित नहीं" : "Not announced");
    return [x.name, form, exam];
  }
  /** Dates part of a report, soonest first. */
  function datePart(items, lang) {
    var L = T[lang], r = items.map(function (x) { return [x.exam_start || (x.expect && x.expect[0].date) || "9", dateRow(x, lang)]; }).filter(function (x) { return x[1]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).slice(0, 7).map(function (x) { return x[1]; });
    return r.length ? { h: L.dt, table: [L.dh, r, [.42, .29, .29]] } : { h: L.dt, text: L.nod };
  }
  function dates() { return fetch("../DB/pehchaan_deadlines.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (x) { return x.items; }); }
  root.PehchaanReport = { mount: mount, datePart: datePart, dates: dates, date: date, _draw: draw };
})(typeof window !== "undefined" ? window : globalThis);
