/** Games and helpers on the "AI for students" page (guides/ai-for-students.html, English and Hindi). Nothing typed here leaves the phone. */
(function () {
  var hi = /^hi/.test(document.documentElement.lang), n = hi ? 1 : 0, $ = function (i) { return document.getElementById(i); };
  function el(tag, txt, cls) { var e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; }
  function btn(txt, f) { var b = el("button", txt, "ai-b"); b.type = "button"; b.onclick = f; return b; }
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* 1. Guess the result */
  (function () {
    var box = $("g-guess"); if (!box) return;
    var out = el("div", "", "ai-out"); out.setAttribute("aria-live", "polite");
    function show(pick) {
      out.textContent = ""; out.appendChild(el("p", (pick ? ["Right. ", "सही। "] : ["Many people think so. ", "बहुत लोग यही सोचते हैं। "])[n] + ["In practice, students who took answers from AI scored 48% more. In the exam, without AI, they scored 17% less than the others.", "अभ्यास में AI से जवाब लेने वालों के नंबर 48% ज़्यादा थे। परीक्षा में, AI के बिना, उनके नंबर बाकियों से 17% कम आए।"][n]));
      [[["No AI", "बिना AI"], 100, "#9DB8AE"], [["Answers from AI", "AI से जवाब"], 83, "#F0997B"], [["Only hints from AI", "AI से सिर्फ़ संकेत"], 100, "#EF9F27"]].forEach(function (r) { var d = el("div", "", "ai-bar"); d.appendChild(el("span", r[0][n])); var t = el("i", r[1] === 100 && r[2] === "#EF9F27" ? ["about 100", "करीब 100"][n] : String(r[1])); t.style.width = r[1] * .6 + "%"; t.style.background = r[2]; d.appendChild(t); out.appendChild(d); });
      out.appendChild(el("p", ["Exam marks, when students without AI are counted as 100.", "परीक्षा के नंबर, बिना AI वालों को 100 मानकर।"][n], "ai-s"));
    }
    box.appendChild(btn(["Students who took answers from AI", "AI से जवाब लेने वाले"][n], function () { show(0); })); box.appendChild(btn(["Students who did not use AI", "बिना AI वाले"][n], function () { show(1); })); box.appendChild(out);
  })();

  /* 2. Lines to copy, filled with the student's own class and topic */
  (function () {
    var box = $("g-lines"); if (!box) return;
    var L = [
      [["Explain it", "समझाओ"], function (c, t) { return hi ? "मैं " + c + " में हूँ। " + t + " को आसान हिंदी में समझाओ। मेरे गाँव या शहर की ज़िंदगी से एक उदाहरण दो। 10 लाइन से ज़्यादा मत लिखो।" : "I am in " + c + ". Explain " + t + " in easy words. Give one example from daily life in a small town. Keep it under 10 lines."; }],
      [["Quiz me", "मुझसे पूछो"], function (c, t) { return hi ? t + " पर मुझसे 5 सवाल पूछो। एक बार में एक ही। मेरे जवाब का इंतज़ार करो, फिर बताओ कि सही है या नहीं।" : "Ask me 5 questions on " + t + ". One at a time. Wait for my answer, then tell me if it is right."; }],
      [["Only a hint", "सिर्फ़ संकेत"], function (c, t) { return hi ? "मैं " + t + " के एक सवाल पर अटक गया/गई हूँ। जवाब मत दो। सिर्फ़ एक संकेत दो और मेरे जवाब का इंतज़ार करो।" : "I am stuck on a question about " + t + ". Do not give the answer. Give one hint and wait for my reply."; }],
      [["Find my mistake", "मेरी गलती"], function (c, t) { return hi ? "यह " + t + " पर मेरा हल है। बताओ कि पहली गलती कहाँ है और क्यों। सही जवाब अभी मत बताओ।" : "This is my own solution on " + t + ". Show me where the first mistake is, and why. Do not give the right answer yet."; }],
      [["I am the teacher", "अब मैं टीचर"], function (c, t) { return hi ? "अब मैं तुम्हें " + t + " समझाता/समझाती हूँ। तुम " + c + " के छात्र बनो। अंत में बताओ कि मुझसे क्या छूटा या क्या गलत था।" : "Now I will teach you " + t + ". You are a student in " + c + ". At the end, tell me what I missed or got wrong."; }]];
    var c = $("a-class"), t = $("a-topic"), list = el("div"); box.appendChild(list);
    function draw() {
      list.textContent = ""; var cls = c.options[c.selectedIndex].text, top = t.value.trim() || t.placeholder;
      L.forEach(function (x, i) {
        var d = el("div", "", "ai-line"), s = x[1](cls, top); d.appendChild(el("b", (i + 1) + ". " + x[0][n])); d.appendChild(el("p", s));
        d.appendChild(btn(["Copy", "कॉपी करें"][n], function () { var b = this; function ok() { b.textContent = ["Copied", "कॉपी हो गया"][n]; setTimeout(function () { b.textContent = ["Copy", "कॉपी करें"][n]; }, 2000); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(ok, old); else old(); function old() { var a = el("textarea"); a.value = s; document.body.appendChild(a); a.select(); try { if (document.execCommand("copy")) ok(); } catch (e) {} a.remove(); } }));
        list.appendChild(d);
      });
    }
    c.onchange = draw; t.oninput = draw; draw();
  })();

  /* 3. Catch the mistake: the student taps the wrong words */
  (function () {
    var box = $("g-spot"); if (!box) return;
    var Q = [
      { p: [["Chhattisgarh became a state on 1 November ", "छत्तीसगढ़ राज्य 1 नवंबर "], ["2001", "2001"], [". Before that it was part of ", " को बना। इससे पहले यह "], ["Madhya Pradesh", "मध्य प्रदेश"], [". Its state bird is the ", " में था। राज्य पक्षी "], ["hill myna", "पहाड़ी मैना"], [".", " है।"]], w: 1, a: ["The year was 2000.", "साल 2000 था।"] },
      { p: [["Chitrakote waterfall is in ", "चित्रकोट झरना "], ["Bastar", "बस्तर"], [". It is on the ", " में है। यह "], ["Mahanadi", "महानदी"], [" river. People call it ", " नदी पर है। इसे "], ["India’s Niagara", "भारत का नियाग्रा"], [".", " भी कहते हैं।"]], w: 3, a: ["Chitrakote is on the Indravati river.", "चित्रकोट इंद्रावती नदी पर है।"] },
      { p: [["Plants make food in ", "पौधे "], ["sunlight", "सूरज की रोशनी"], [". They take in ", " में भोजन बनाते हैं। वे "], ["oxygen", "ऑक्सीजन"], [" and ", " और "], ["water", "पानी"], [" for it.", " लेकर इसे बनाते हैं।"]], w: 3, a: ["For making food, plants take in carbon dioxide and give out oxygen.", "भोजन बनाने के लिए पौधे कार्बन डाइऑक्साइड लेते हैं और ऑक्सीजन छोड़ते हैं।"] }];
    var i = 0, good = 0;
    function draw() {
      box.textContent = ""; if (i >= Q.length) { box.appendChild(el("p", [good + " of 3 caught at the first try. Real AI answers can hide mistakes the same way.", "3 में से " + good + " गलतियाँ पहली बार में पकड़ीं। असली AI के जवाब में भी गलती ऐसे ही छिपी हो सकती है।"][n])); box.appendChild(btn(["Play again", "फिर खेलें"][n], function () { i = good = 0; draw(); })); return; }
      var q = Q[i], tries = 0, p = el("p", "", "ai-q"), out = el("div", "", "ai-out"); out.setAttribute("aria-live", "polite"); box.appendChild(el("b", [(i + 1) + " of 3. Tap the wrong part.", (i + 1) + " / 3. जो हिस्सा गलत है, उसे दबाएँ।"][n]));
      q.p.forEach(function (x, k) {
        if (k % 2 === 0) { p.appendChild(document.createTextNode(x[n])); return; }
        var b = el("button", x[n], "ai-w"); b.type = "button"; b.onclick = function () {
          if (k !== q.w) { tries++; b.disabled = true; out.textContent = ["This part is right. Try another.", "यह हिस्सा सही है। दूसरा देखें।"][n]; return; }
          if (!tries) good++; p.querySelectorAll("button").forEach(function (z) { z.disabled = true; }); b.className = "ai-w on"; out.textContent = ""; out.appendChild(el("p", ["Yes! ", "सही पकड़े! "][n] + q.a[n])); out.appendChild(btn(["Next", "आगे"][n], function () { i++; draw(); }));
        }; p.appendChild(b);
      });
      box.appendChild(p); box.appendChild(out);
    }
    draw();
  })();

  /* 4. Finish the free course: 9 sittings of 30 minutes, ticks stay on this phone */
  (function () {
    var box = $("g-course"); if (!box) return;
    var K = "pehchaan_ai_course_v1", s = load(K), bar = el("p", "", "ai-s"); bar.setAttribute("aria-live", "polite");
    function say() { var d = 0; for (var k = 1; k <= 9; k++) if (s[k]) d++; bar.textContent = d === 9 ? ["Done! Download your certificate and show it at home.", "पूरा हो गया! सर्टिफ़िकेट डाउनलोड करें और घर पर दिखाएँ।"][n] : [d + " of 9 days done. 30 minutes a day is enough.", "9 में से " + d + " दिन पूरे। रोज़ 30 मिनट काफ़ी हैं।"][n]; }
    var g = el("div", "", "ai-days"); for (var k = 1; k <= 9; k++) (function (k) { var l = el("label"), c = el("input"); c.type = "checkbox"; c.checked = !!s[k]; c.onchange = function () { s[k] = c.checked; save(K, s); say(); }; l.appendChild(c); l.appendChild(document.createTextNode([" Day ", " दिन "][n] + k)); g.appendChild(l); })(k);
    box.appendChild(g); box.appendChild(bar); say();
  })();
})();
