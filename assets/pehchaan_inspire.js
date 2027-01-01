/**
 * One inspiring line a day, for the footer of every tool and for every report.
 * Rules: each line has a source we read (src). No politicians who hold office now, no unverified quotes,
 * and nothing that says "just work harder". Not for the "Confused or tense?" page.
 * t = where it fits: exam, second (a second chance), start (finding your way), money, girls.
 */
(function (root) {
  var L = [
  { t: ["second", "exam"], en: "Dr. A.P.J. Abdul Kalam missed becoming an Air Force pilot by one place. He later led India’s missile work and became President.", hi: "डॉ. ए.पी.जे. अब्दुल कलाम एक स्थान से वायु सेना के पायलट नहीं बन पाए। आगे चलकर वे मिसाइल मैन और भारत के राष्ट्रपति बने।", src: "https://www.thestatesman.com/india/apj-abdul-kalam-national-geographic-showcase-rare-facets-indias-missile-mans-life-october-8-1502692696.html" },
  { t: ["exam", "start"], en: "Srinivasa Ramanujan lost his college scholarship and failed the same exam twice. The world still studies his maths.", hi: "श्रीनिवास रामानुजन की कॉलेज स्कॉलरशिप छूट गई और वे एक ही परीक्षा में दो बार फ़ेल हुए। दुनिया आज भी उनका गणित पढ़ती है।", src: "https://mathshistory.st-andrews.ac.uk/SH/ramanujan_sh.pdf" },
  { t: ["second", "money"], en: "People laughed when Dashrath Manjhi began cutting a road through a hill by hand. It took him 22 years, and his village still uses it.", hi: "दशरथ मांझी ने हाथ से पहाड़ काटना शुरू किया तो लोग हँसे। 22 साल लगे, और उनका गाँव आज भी उस रास्ते पर चलता है।", src: "https://en.wikipedia.org/wiki/Dashrath_Manjhi" },
  { t: ["girls", "start"], en: "Teejan Bai of Chhattisgarh faced opposition at home and in her community for singing Pandavani. She went on to receive the Padma Vibhushan.", hi: "छत्तीसगढ़ की तीजन बाई को पंडवानी गाने पर घर और समाज का विरोध सहना पड़ा। आगे चलकर उन्हें पद्म विभूषण मिला।", src: "https://www.dailypioneer.com/page1/a-voice-that-brought-bhima-alive-falls-silent-her-legend-lives-forever" },
  { t: ["second", "girls"], en: "Arunima Sinha lost a leg in 2011. In 2013 she stood on top of Mount Everest.", hi: "अरुणिमा सिन्हा ने 2011 में एक पैर खो दिया। 2013 में वे माउंट एवरेस्ट की चोटी पर थीं।", src: "https://www.guinnessworldrecords.com/world-records/550815-first-female-amputee-to-climb-everest" },
  { t: ["second", "exam"], en: "The Army turned Milkha Singh away three times. He got in on his fourth try, and there he learned to run.", hi: "सेना ने मिल्खा सिंह को तीन बार नहीं लिया। चौथी बार में वे चुने गए, और वहीं उन्होंने दौड़ना सीखा।", src: "https://www.deccanherald.com/sports/how-milkha-singh-became-the-flying-sikh-999171.html" },
  { t: ["exam", "girls"], en: "Mirabai Chanu could not complete her event at the 2016 Olympics. At the next Olympics she won silver.", hi: "मीराबाई चानू 2016 ओलंपिक में अपनी स्पर्धा पूरी नहीं कर पाईं। अगले ओलंपिक में उन्होंने रजत पदक जीता।", src: "https://olympics.com/en/news/indian-weightlifter-mirabai-chanu-olympic-medal-silver-tokyo-2020" },
  { t: ["exam", "second"], en: "Abhinav Bindra left the 2004 Olympics without a medal. In 2008 he won India’s first individual gold.", hi: "अभिनव बिंद्रा 2004 ओलंपिक से बिना पदक लौटे। 2008 में उन्होंने भारत का पहला व्यक्तिगत स्वर्ण पदक जीता।", src: "https://issf-sports.org/news/4385" },
  { t: ["second", "girls"], en: "Manu Bhaker’s pistol failed at the Tokyo Olympics. Three years later she won two medals in Paris.", hi: "टोक्यो ओलंपिक में मनु भाकर की पिस्टल खराब हो गई थी। तीन साल बाद उन्होंने पेरिस में दो पदक जीते।", src: "https://olympics.com/en/news/paris-2024-olympics-shooting-india-results-scores" },
  { t: ["second", "exam"], en: "Chandrayaan-2’s lander crashed in 2019. ISRO studied what went wrong, and Chandrayaan-3 landed on the Moon in 2023.", hi: "2019 में चंद्रयान-2 का लैंडर टकरा गया था। इसरो ने गलती समझी, और 2023 में चंद्रयान-3 चाँद पर उतरा।", src: "https://www.scientificamerican.com/article/chandrayaan-3-makes-historic-touchdown-on-the-moon/" },
  { t: ["exam", "second"], en: "India’s first SLV-3 rocket failed in 1979. The next year, the same team’s rocket put a satellite in orbit.", hi: "भारत का पहला SLV-3 रॉकेट 1979 में असफल रहा। अगले ही साल उसी रॉकेट ने उपग्रह को कक्षा में पहुँचाया।", src: "https://factly.in/data-isros-missions-launches-journey-in-numbers" },
  { t: ["exam", "start"], en: "Gregor Mendel failed the teachers’ exam twice. Today he is called the father of genetics.", hi: "ग्रेगर मेंडल शिक्षक बनने की परीक्षा में दो बार फ़ेल हुए। आज उन्हें आनुवंशिकी का जनक कहा जाता है।", src: "https://www.nature.com/scitable/topicpage/gregor-mendel-a-private-scientist-6618227" },
  { t: ["exam", "second"], en: "Albert Einstein was not selected the first time he took his college entrance exam. He studied one more year and got in.", hi: "अल्बर्ट आइंस्टीन पहली बार कॉलेज की प्रवेश परीक्षा में नहीं चुने गए। एक साल और पढ़े, और दाखिला मिल गया।", src: "https://history.aip.org/exhibits/einstein/early2.htm" },
  { t: ["girls", "start"], en: "Women were not allowed in Marie Curie’s home university. She studied in secret classes, and later won two Nobel Prizes.", hi: "मैरी क्यूरी के शहर के विश्वविद्यालय में महिलाओं को दाखिला नहीं मिलता था। उन्होंने छिपकर पढ़ाई की, और आगे दो नोबेल पुरस्कार जीते।", src: "https://nobelprize.org/womenwhochangedscience/stories/marie-curie" },
  { t: ["girls", "start"], en: "People threw stones and dung at Savitribai Phule on her way to teach girls. She carried a second sari and kept going.", hi: "लड़कियों को पढ़ाने जाते समय सावित्रीबाई फुले पर लोग पत्थर और गोबर फेंकते थे। वे दूसरी साड़ी साथ रखतीं और आगे बढ़ती रहीं।", src: "https://www.business-standard.com/article/pti-stories/savitribai-the-woman-who-started-girls-school-171-years-ago-120010300942_1.html" },
  { t: ["money", "girls"], en: "Phoolbasan Bai Yadav of Rajnandgaon grew up poor and started a women’s group with two rupees a week. She received the Padma Shri in 2012.", hi: "राजनांदगाँव की फूलबासन बाई यादव का बचपन गरीबी में बीता। हफ़्ते के दो रुपये से महिला समूह शुरू किया। 2012 में उन्हें पद्मश्री मिला।", src: "https://www.shethepeople.tv/news/chattisgarh-phoolbasan-yadav-kbc-12-karamveer" },
  { t: ["money", "girls"], en: "Renuka Yadav sold milk on her bicycle in Rajnandgaon. In 2016 she became the first woman from Chhattisgarh to reach the Olympics.", hi: "रेणुका यादव राजनांदगाँव में साइकिल पर दूध बेचती थीं। 2016 में वे ओलंपिक पहुँचने वाली छत्तीसगढ़ की पहली महिला बनीं।", src: "https://www.ibtimes.co.in/rio-olympics-2016-renuka-yadav-milk-seller-olympian-686516" },
  { t: ["second", "girls"], en: "Mary Kom lost the final at her first World Championships. She came back and won the title six times.", hi: "मैरी कॉम अपनी पहली विश्व चैंपियनशिप का फ़ाइनल हार गईं। फिर वापसी की और छह बार खिताब जीता।", src: "https://olympics.com/en/news/indian-boxer-mary-kom-awards-achievements-titles-medals-olympics-world-champion" },
  { t: ["girls", "second"], en: "Wilma Rudolph wore a leg brace as a child. At 20 she won three Olympic gold medals in running.", hi: "विल्मा रूडोल्फ़ बचपन में पैर में सहारा लगाकर चलती थीं। 20 साल की उम्र में उन्होंने दौड़ में तीन ओलंपिक स्वर्ण जीते।", src: "https://www.womenshistory.org/stories/biographies/wilma-rudolph" },
  { t: ["start"], en: "Louis Braille lost his sight as a small child. At 15 he made the system that lets blind people read.", hi: "लुई ब्रेल की आँखों की रोशनी बचपन में चली गई। 15 साल की उम्र में उन्होंने वह लिपि बनाई जिससे दृष्टिहीन लोग पढ़ते हैं।", src: "https://www.nationalgeographic.com/history/article/louis-braille-writing-system-creator" },
  { t: ["start", "money"], en: "At school, Dr. B.R. Ambedkar was made to sit apart from other children. He later chaired the committee that drafted India’s Constitution.", hi: "स्कूल में डॉ. बी.आर. अंबेडकर को बाकी बच्चों से अलग बैठाया जाता था। आगे वे संविधान की प्रारूप समिति के अध्यक्ष बने।", src: "https://blogs.lse.ac.uk/lsehistory/2016/04/26/educate-agitate-organise-a-short-biography-of-dr-b-r-ambedkar" },
  { t: ["money", "start"], en: "Michael Faraday had little schooling and worked as a bookbinder’s helper. He read the books he bound, and became a great scientist.", hi: "माइकल फ़ैराडे ज़्यादा स्कूल नहीं जा पाए और किताबों की जिल्द बाँधने का काम करते थे। वही किताबें पढ़कर वे महान वैज्ञानिक बने।", src: "https://mathshistory.st-andrews.ac.uk/Biographies/Faraday.html" },
  { t: ["start"], en: "“The journey of a thousand miles begins with a single step.” Laozi", hi: "“हज़ार मील का सफ़र एक कदम से शुरू होता है।” लाओत्से", src: "Tao Te Ching, chapter 64" },
  { t: ["exam"], en: "“करत करत अभ्यास के, जड़मति होत सुजान।” With practice, even a slow learner becomes wise. Kavi Vrind", hi: "“करत करत अभ्यास के, जड़मति होत सुजान। रसरी आवत जात ते, सिल पर परत निसान॥” कवि वृंद", src: "Vrind Satsai" },
  { t: ["start", "exam"], en: "“Arise, awake, and stop not till the goal is reached.” Swami Vivekananda", hi: "“उठो, जागो और लक्ष्य तक पहुँचने से पहले मत रुको।” स्वामी विवेकानंद", src: "Complete Works of Swami Vivekananda" },
  { t: ["second", "exam"], en: "“धीरे-धीरे रे मना, धीरे सब कुछ होय।” Slowly, O mind; fruit comes in its season. Kabir", hi: "“धीरे-धीरे रे मना, धीरे सब कुछ होय। माली सींचे सौ घड़ा, ऋतु आए फल होय॥” कबीर", src: "Kabir, doha" },
  { t: ["start", "exam"], en: "“काल करे सो आज कर।” What you plan for tomorrow, begin today. Kabir", hi: "“काल करे सो आज कर, आज करे सो अब।” कबीर", src: "Kabir, doha" },
  { t: ["money", "start"], en: "Work gets done by effort, not by wishing. Panchatantra", hi: "“उद्यमेन हि सिध्यन्ति कार्याणि न मनोरथैः।” काम मेहनत से पूरे होते हैं, सिर्फ़ चाहने से नहीं। पंचतंत्र", src: "Panchatantra 2.136" }
  ];
  var DAY = Math.floor((Date.now() + 19800000) / 86400000);
  /** Today's line for a topic. n moves to the next one, so each page of a report gets its own line. */
  function pick(tag, n) { var p = L.filter(function (x) { return !tag || x.t.indexOf(tag) >= 0; }); return p[(DAY + (n || 0)) % p.length]; }
  function lang() { return /^hi/.test(document.documentElement.lang || "") ? "hi" : "en"; }
  function mount() {
    var s = document.querySelector("script[data-inspire]"), tag = s ? s.getAttribute("data-inspire") : "", x = pick(tag);
    document.querySelectorAll(".brand-footer").forEach(function (f) {
      var p = f.querySelector(".insp-line");
      if (!p) { p = document.createElement("p"); p.className = "insp-line notranslate"; p.setAttribute("translate", "no"); p.style.cssText = "max-width:34rem;margin:0 auto 18px;padding:14px 16px;border-top:2px solid #EF9F27;font-size:14px;font-weight:500;line-height:1.7;color:#085041;text-align:center"; f.insertBefore(p, f.firstChild); }
      p.textContent = x[lang()];
    });
  }
  root.PehchaanInspire = { lines: L, pick: pick, mount: mount };
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
    new MutationObserver(mount).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (typeof module !== "undefined" && module.exports) module.exports = root.PehchaanInspire;
})(typeof window !== "undefined" ? window : globalThis);
