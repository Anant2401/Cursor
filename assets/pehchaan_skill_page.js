/** "7 Days, 1 Skill" page (guides/learn-a-skill-7-days.html, English and Hindi). First skill: Google Sheets. Everything typed stays on the phone. */
(function () {
  var hi = /^hi/.test(document.documentElement.lang), n = hi ? 1 : 0, K = "pehchaan_skill_sheets_v1", $ = function (i) { return document.getElementById(i); };
  function el(tag, txt, cls) { var e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; }
  function load() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  var S = load(); S.d = S.d || {}; function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }
  function rs(v) { return "₹" + (Math.round(v * 100) / 100).toLocaleString("en-IN"); }

  /* A small sheet to practise on */
  var TY = [["Food", "खाना"], ["Travel", "आना-जाना"], ["Phone", "फ़ोन"], ["Study", "पढ़ाई"], ["Home", "घर"]], COL = ["#ef9f27", "#7f77dd", "#378add", "#1d9e75", "#d85a30"];
  var R = [[1, ["Rice and dal", "चावल और दाल"], 0, 1200], [3, ["Bus pass", "बस पास"], 1, 300], [5, ["Recharge", "रिचार्ज"], 2, 299], [9, ["Vegetables", "सब्ज़ी"], 0, 600], [12, ["Notebooks", "कॉपियाँ"], 3, 150], [20, ["Electricity", "बिजली बिल"], 4, 700]];
  function nums(a, b) { return R.slice(a - 2, b - 1).map(function (r) { return r[3]; }); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  /** Works out SUM, AVERAGE, MAX, MIN, COUNT and SUMIF on rows 2 to 7. Returns {v} or {e: what is wrong}. */
  function calc(f) {
    f = f.replace(/[“”„]/g, '"').replace(/\s+/g, "").trim();
    if (f[0] !== "=") return { e: ["Start with the = sign.", "शुरुआत = के निशान से करें।"] };
    if (/\($|\([^)]*$/.test(f)) return { e: ["Close the bracket ) at the end.", "अंत में ब्रैकेट ) बंद करें।"] };
    var m = /^=(SUM|AVERAGE|MAX|MIN|COUNT)\(D([2-7]):D([2-7])\)$/i.exec(f);
    if (m && +m[2] <= +m[3]) { var a = nums(+m[2], +m[3]), k = m[1].toUpperCase(); return { v: k === "SUM" ? sum(a) : k === "AVERAGE" ? sum(a) / a.length : k === "MAX" ? Math.max.apply(null, a) : k === "MIN" ? Math.min.apply(null, a) : a.length, n: k === "COUNT" }; }
    m = /^=SUMIF\(C2:C7[,;]"([^"]+)"[,;]D2:D7\)$/i.exec(f);
    if (m) return { v: sum(R.filter(function (r) { return TY[r[2]][n].replace(/\s/g, "").toLowerCase() === m[1].toLowerCase(); }).map(function (r) { return r[3]; })) };
    return { e: ["Check the spelling. The amounts are in D2 to D7.", "स्पेलिंग देखें। रकम D2 से D7 में है।"] };
  }
  (function () {
    var box = $("g-sheet"); if (!box) return;
    var wrap = el("div", "", "sk-t"), t = el("table"), h = el("tr"), bars = el("div", "", "sk-bars");
    ["", "A", "B", "C", "D"].forEach(function (x) { h.appendChild(el("th", x)); }); t.appendChild(h);
    var h2 = el("tr"); ["1"].concat([["Date", "Item", "Type", "Amount"], ["तारीख", "चीज़", "प्रकार", "रकम"]][n]).forEach(function (x, i) { h2.appendChild(el(i ? "td" : "th", x, i ? "sk-h" : "")); }); t.appendChild(h2);
    R.forEach(function (r, i) { var q = el("tr"); q.appendChild(el("th", String(i + 2))); q.appendChild(el("td", String(r[0]))); q.appendChild(el("td", r[1][n])); q.appendChild(el("td", TY[r[2]][n])); var c = el("td"), p = el("input"); p.type = "number"; p.min = 0; p.max = 999999; p.inputMode = "numeric"; p.value = r[3]; p.setAttribute("aria-label", ["Amount in D", "रकम, D"][n] + (i + 2)); p.oninput = function () { r[3] = Math.max(0, +p.value || 0); chart(); }; c.appendChild(p); q.appendChild(c); t.appendChild(q); });
    wrap.appendChild(t); box.appendChild(wrap);
    var Q = [[["Find the total. Type: =SUM(D2:D7)", "कुल खर्च निकालें। लिखें: =SUM(D2:D7)"], function () { return sum(nums(2, 7)); }], [["Find the biggest expense. Use MAX in place of SUM.", "सबसे बड़ा खर्च निकालें। SUM की जगह MAX लिखें।"], function () { return Math.max.apply(null, nums(2, 7)); }], [['Only food. Type: =SUMIF(C2:C7,"Food",D2:D7)', 'सिर्फ़ खाने का खर्च। लिखें: =SUMIF(C2:C7,"खाना",D2:D7)'], function () { return sum(R.filter(function (r) { return !r[2]; }).map(function (r) { return r[3]; })); }]], i = 0;
    var ask = el("p", "", "sk-ask"), f = el("input"), b = el("button", ["Enter", "Enter दबाएँ"][n], "ai-b"), out = el("div", "", "ai-out"), lab = el("label", ["Formula", "फ़ॉर्मूला"][n]); f.type = "text"; f.id = "sk-f"; lab.htmlFor = "sk-f"; f.autocomplete = "off"; f.spellcheck = false; f.setAttribute("autocapitalize", "off"); b.type = "button"; out.setAttribute("aria-live", "polite");
    function q() { ask.textContent = i < Q.length ? (i + 1) + "/3. " + Q[i][0][n] : ["All three done. You just used the same formulas that offices use. Change any amount above and try again.", "तीनों पूरे! आपने वही फ़ॉर्मूले चलाए जो दफ़्तरों में चलते हैं। ऊपर कोई भी रकम बदलकर फिर देखें।"][n]; }
    function go() { var a = calc(f.value); out.textContent = ""; if (a.e) { out.appendChild(el("p", a.e[n])); return; } out.appendChild(el("p", "= " + (a.n ? a.v : rs(a.v)), "sk-v")); if (i < Q.length) { if (Math.abs(a.v - Q[i][1]()) < .01) { i++; f.value = ""; out.appendChild(el("p", ["Correct!", "सही!"][n])); q(); } else out.appendChild(el("p", ["The formula works, but it answers another question. Read the task again.", "फ़ॉर्मूला चल गया, पर यह दूसरे सवाल का जवाब है। काम फिर पढ़ें।"][n])); } }
    b.onclick = go; f.onkeydown = function (e) { if (e.key === "Enter") go(); };
    box.appendChild(ask); box.appendChild(lab); box.appendChild(f); box.appendChild(b); box.appendChild(out);
    function chart() { bars.textContent = ""; bars.appendChild(el("b", ["Where the money went", "पैसा कहाँ गया"][n])); var tot = TY.map(function (_, k) { return sum(R.filter(function (r) { return r[2] === k; }).map(function (r) { return r[3]; })); }), mx = Math.max.apply(null, tot) || 1; TY.forEach(function (x, k) { var d = el("div", "", "sk-b"); d.appendChild(el("span", x[n])); var o = el("div"), j = el("i"); j.style.width = tot[k] / mx * 100 + "%"; j.style.background = COL[k]; o.appendChild(j); d.appendChild(o); d.appendChild(el("em", rs(tot[k]))); bars.appendChild(d); }); }
    box.appendChild(bars); chart(); q();
  })();

  /* The seven days */
  var D = [
    [["Make the sheet", "शीट बनाएँ"], ["Open the Google Sheets app and start a blank sheet. In row 1 write: Date, Item, Type, Amount.", "Google Sheets ऐप खोलें और खाली शीट बनाएँ। पहली लाइन में लिखें: तारीख, चीज़, प्रकार, रकम।"], ["Made a sheet with clear headings", "साफ़ शीर्षक वाली शीट बनाई"]],
    [["Fill 10 rows", "10 लाइनें भरें"], ["Write 10 expenses. Use real ones if your family agrees, or make up numbers.", "10 खर्च लिखें। घर वाले मानें तो असली, नहीं तो मन से बनाए हुए।"], ["Entered 10 records neatly", "10 जानकारियाँ साफ़-साफ़ भरीं"]],
    [["Find the total", "कुल निकालें"], ["In an empty box type =SUM(D2:D11). Add up the numbers yourself once to check.", "खाली खाने में लिखें =SUM(D2:D11)। एक बार खुद जोड़कर मिलाएँ।"], ["Used SUM and checked it by hand", "SUM चलाया और खुद जोड़कर जाँचा"]],
    [["Average and biggest", "औसत और सबसे बड़ा"], ["Try =AVERAGE(D2:D11) and =MAX(D2:D11). Which item is the biggest?", "=AVERAGE(D2:D11) और =MAX(D2:D11) चलाएँ। सबसे बड़ा खर्च कौन सा है?"], ["Used AVERAGE and MAX", "AVERAGE और MAX चलाया"]],
    [["Total for each type", "हर प्रकार का कुल"], ['Type =SUMIF(C2:C11,"Food",D2:D11). The word must match your own sheet.', 'लिखें =SUMIF(C2:C11,"खाना",D2:D11)। शब्द वही हो जो आपकी शीट में है।'], ["Found the total of each type with SUMIF", "SUMIF से हर प्रकार का कुल निकाला"]],
    [["Make a chart", "चार्ट बनाएँ"], ["Write each type and its total in two columns. Select them, tap +, then Chart.", "दो कॉलम में हर प्रकार और उसका कुल लिखें। उन्हें चुनें, + दबाएँ, फिर Chart।"], ["Made a chart that others can read", "ऐसा चार्ट बनाया जो कोई भी समझ ले"]],
    [["Tell the story", "बात समझाएँ"], ["Show the chart to one person. Say one thing you found and one thing you would change.", "किसी एक को चार्ट दिखाएँ। एक बात बताएँ जो पता चली, और एक जो आप बदलेंगे।"], ["Explained the result to another person", "किसी को नतीजा समझाया"]]];
  var box = $("g-days"); if (!box) return;
  var bar = el("p", "", "ai-s"); bar.setAttribute("aria-live", "polite");
  function done() { return D.filter(function (_, k) { return S.d[k + 1]; }).length; }
  function say() { var c = done(); bar.textContent = c === 7 ? ["All 7 days done. Print your proof sheet below.", "सातों दिन पूरे। नीचे से अपनी प्रूफ़ शीट निकालें।"][n] : [c + " of 7 days done. Missed a day? Just continue.", "7 में से " + c + " दिन पूरे। कोई दिन छूटा? बस आगे बढ़ें।"][n]; $("g-proof").hidden = !c; }
  D.forEach(function (d, k) { var l = el("label", "", "sk-d"), c = el("input"), s = el("div"); c.type = "checkbox"; c.checked = !!S.d[k + 1]; c.onchange = function () { S.d[k + 1] = c.checked; save(); say(); }; s.appendChild(el("b", ["Day ", "दिन "][n] + (k + 1) + ": " + d[0][n])); s.appendChild(el("span", d[1][n])); l.appendChild(c); l.appendChild(s); box.appendChild(l); });
  box.appendChild(bar);
  ["found", "change"].forEach(function (k) { var i = $("sk-" + k); i.value = S[k] || ""; i.oninput = function () { S[k] = i.value; save(); }; });
  say();
  try { if (hi && !localStorage.getItem("pehchaan_report_lang")) localStorage.setItem("pehchaan_report_lang", "hi"); } catch (e) {}
  if (window.PehchaanReport) PehchaanReport.mount($("pr-report"), { tag: "start", build: function (lang) {
    var h = lang === "hi", m = h ? 1 : 0, c = done(), p = [{ h: ["What I did", "मैंने क्या किया"][m], rows: D.map(function (d, k) { return S.d[k + 1] ? [d[2][m], ["Day ", "दिन "][m] + (k + 1)] : null; }).filter(Boolean) }];
    if ((S.found || "").trim()) p.push({ h: ["What I found", "मुझे क्या पता चला"][m], text: S.found.trim() }); if ((S.change || "").trim()) p.push({ h: ["What I would change", "मैं क्या बदलूँगा/बदलूँगी"][m], text: S.change.trim() });
    return { tool: h ? "7 दिन, 1 हुनर" : "7 Days, 1 Skill", title: h ? "प्रूफ़ शीट: Google Sheets" : "proof sheet: Google Sheets", file: "Sheets-proof", sub: h ? "हुनर: जानकारी को भरना, जोड़ना और समझाना" : "Skill: enter data, work it out and explain it", head: h ? "7 में से " + c + " दिन का अभ्यास पूरा" : c + " of 7 days of practice done", note: h ? "यह मेरे अपने अभ्यास का रिकॉर्ड है, सर्टिफ़िकेट नहीं। इंटरव्यू में अपनी शीट भी दिखाएँ।" : "This is a record of my own practice, not a certificate. Show your sheet too in an interview.", parts: p,
      steps: [["Keep the sheet going for one full month", "शीट को पूरे एक महीने चलाएँ"], ["Make one for someone else: a shop, a club or a class", "किसी और के लिए बनाएँ: दुकान, क्लब या क्लास"], ["Learn two more: sorting and filters", "दो चीज़ें और सीखें: sort और filter"]].map(function (x) { return x[m]; }) };
  } });
})();
