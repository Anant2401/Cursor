#!/usr/bin/env python3
"""Make a vertical (1080x1920) text video with soft music, for YouTube Shorts and Instagram Reels.

Usage: python3 scripts/make-short-video.py scripts/videos/name.json assets/videos/name.mp4 [--check folder]
--check saves one picture per scene and makes no video. Always look at these first.
Scene types: hook, path, clue (with n of 6), count (one big number), end,
chat (phone chat: msgs [[me|ai|sys, text]]), bars (rows [[name, value shown, percent, colour]]), split (AI does / you do), pick (two or three choices, right = index or none), steps (numbered list). Icons: path, gear, heart, bars, book, tool, ask, cup, ring, bowl, coin, people, medal.
The music is made by this script, so there is no copyright issue. Needs playwright, numpy, ffmpeg, Google Chrome.
"""
import base64, html, json, pathlib, subprocess, sys, tempfile, wave
import numpy as np
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FPS, MOVE = 30, 27
LAB = ["कब चुनें", "आगे क्या"]
spec = json.load(open(sys.argv[1], encoding="utf-8"))["scenes"]
check = pathlib.Path(sys.argv[sys.argv.index("--check") + 1]) if "--check" in sys.argv else None
e = html.escape
logo = base64.b64encode((ROOT / "assets/pehchaan_icon.svg").read_bytes()).decode()
def chat(m): return ''.join(f'<div class="a m {k}">{e(t)}</div>' for k, t in m)
S = 'fill="none" stroke="#ef9f27" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"'
teeth = "".join(f'<path d="M50 9v12" transform="rotate({a} 50 50)"/>' for a in range(0, 360, 45))
ICON = {
 "path": '<path d="M50 92V56M50 56C50 38 22 40 20 14M50 56C50 38 78 40 80 14M50 56V12"/><path d="M12 22l8-9 9 8M71 21l9-8 8 9M41 20l9-9 9 9"/>',
 "gear": f'<circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="10"/>{teeth}',
 "heart": '<path d="M50 86C10 60 8 36 22 24c12-10 24-3 28 8 4-11 16-18 28-8 14 12 12 36-28 62z"/><path d="M50 42v24M38 54h24"/>',
 "bars": '<path d="M12 88h76M24 88V62M44 88V48M64 88V34M84 88V18"/>',
 "book": '<path d="M50 28C40 18 24 16 10 18v60c14-2 30 0 40 10 10-10 26-12 40-10V18c-14-2-30 0-40 10zM50 28v60"/>',
 "tool": '<path d="M70 12a22 22 0 0 0-26 29L12 73a10 10 0 0 0 14 15l33-32a22 22 0 0 0 29-26L74 43 58 27z"/>',
 "cup": '<path d="M16 36h54v26a22 22 0 0 1-22 22H38a22 22 0 0 1-22-22zM70 44h8a10 10 0 0 1 0 22h-8M32 12v12M46 12v12M60 12v12"/>',
 "ring": '<rect x="14" y="20" width="72" height="66" rx="10"/><path d="M14 42h72M34 10v18M66 10v18M36 64h28"/>',
 "bowl": '<path d="M10 48h80a40 36 0 0 1-80 0zM26 48c0-22 48-22 48 0M50 20v10"/>',
 "coin": '<circle cx="38" cy="50" r="27"/><path d="M28 40h20M28 50h20M34 40c14 0 14 20 0 20l12 10M60 27a27 27 0 0 1 0 46"/>',
 "people": '<circle cx="50" cy="32" r="13"/><path d="M26 82c0-32 48-32 48 0"/><circle cx="18" cy="42" r="9"/><circle cx="82" cy="42" r="9"/><path d="M6 76c0-12 6-18 14-18M94 76c0-12-6-18-14-18"/>',
 "medal": '<circle cx="50" cy="64" r="24"/><path d="M36 44L24 10h20l8 24M64 44L76 10H56M50 54v20M42 62h16"/>',
 "ask": '<path d="M32 34c0-28 38-26 38-2 0 17-20 17-20 34"/><path d="M50 86v1"/>'}
CSS = """*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;color:#fff;font-family:Poppins,"Noto Sans Devanagari",sans-serif;overflow:hidden}
.w{position:absolute;left:80px;width:840px;top:260px}.i{width:210px;height:210px;border-radius:60px;background:#ffffff14;padding:42px;margin-bottom:44px}
.k{color:#ef9f27;font-size:50px;font-weight:700;margin-bottom:14px;line-height:1.4}h1,.t,.c span{text-wrap:balance}h1{font-size:110px;line-height:1.3;margin-bottom:44px}
.t{font-size:68px;line-height:1.5;font-weight:500}.c{background:#fff;color:#1a1a2e;border-radius:34px;padding:34px 44px;margin-bottom:28px}
.c b{display:block;color:#085041;font-size:40px;margin-bottom:6px}.c span{display:block;font-size:56px;line-height:1.42;font-weight:600}
.u{display:inline-block;background:#ef9f27;color:#1a1a2e;font-size:60px;font-weight:700;border-radius:30px;padding:26px 40px;margin-top:50px}
.d{display:flex;gap:18px;margin-bottom:40px}.d i{width:34px;height:34px;border-radius:50%;border:5px solid #ef9f27}.d i.on{background:#ef9f27}.q{font-size:88px;line-height:1.5;font-weight:600;text-wrap:balance}.n{font-size:620px;font-weight:700;line-height:1;color:#ef9f27;text-align:center;margin-top:120px}
.h{font-size:72px;line-height:1.35;font-weight:700;text-wrap:balance;margin-bottom:36px}.ph{background:#f4f7f5;border-radius:48px;padding:40px 36px 26px;color:#1a1a2e;display:flex;flex-direction:column}
.m{font-size:50px;line-height:1.45;font-weight:500;padding:24px 34px;border-radius:36px;margin-bottom:24px;max-width:88%}.m.me{background:#cdebdd;align-self:flex-end;border-bottom-right-radius:8px}.m.ai{background:#fff;border:3px solid #d6e0db;align-self:flex-start;border-bottom-left-radius:8px}.m.bad{background:#fbdcd6;align-self:flex-end;border-bottom-right-radius:8px}.m.sys{align-self:center;font-size:38px;color:#475569;padding:6px 20px}
.m mark{background:#ef9f27;border-radius:12px;padding:0 10px}.r{margin-bottom:40px}.r p{font-size:48px;font-weight:600;line-height:1.4;margin-bottom:12px}.r div{height:92px;border-radius:24px;font-size:54px;font-weight:700;line-height:92px;padding-left:28px;color:#1a1a2e;white-space:nowrap}
.sp{display:grid;grid-template-columns:1fr 1fr;gap:24px}.sp>div{background:#fff;color:#1a1a2e;border-radius:34px;padding:32px}.sp b{display:block;font-size:46px;color:#085041;margin-bottom:16px}.sp span{display:block;font-size:44px;line-height:1.4;font-weight:600;padding:16px 0;border-top:3px solid #d6e0db}
.o{background:#fff;color:#1a1a2e;border-radius:34px;padding:32px 40px;margin-bottom:26px;font-size:54px;font-weight:600;line-height:1.4;display:flex;gap:28px}.o i{font-style:normal;color:#8a5200;font-weight:700}.o.ok{background:#ef9f27}.o.no{opacity:.45}.src{font-size:34px;line-height:1.45;opacity:.85;margin-top:26px}
.b{position:absolute;left:80px;top:110px;display:flex;align-items:center;gap:20px;font-size:36px;font-weight:600}.b img{width:72px;border-radius:16px}"""
def page(s):
    a = '<div class="a">%s</div>'
    if s["type"] == "count": parts = [f'<div class=k style="text-align:center;font-size:70px">{e(s["kicker"])}</div>', a % f'<div class=n>{s["n"]}</div>']
    elif "icon" not in s: parts = []
    else: parts = [a % f'<div class=i><svg viewBox="0 0 100 100" {S}>{ICON[s["icon"]]}</svg></div>']
    if s["type"] == "path":
        parts += [a % f'<div class=k>{e(s.get("label") or "रास्ता " + str(s.get("n", "")))}</div><h1>{e(s["title"])}</h1>',
                  a % f'<div class=c><b>{e(s.get("labels", LAB)[0])}</b><span>{e(s["when"])}</span></div>',
                  a % f'<div class=c><b>{e(s.get("labels", LAB)[1])}</b><span>{e(s["leads"])}</span></div>']
    elif s["type"] == "clue":
        parts += [a % ('<div class=d>' + "".join(f'<i class="{"on" if i < s["n"] else ""}"></i>' for i in range(6)) + f'</div><div class=k>{e(s["kicker"])}</div>'), a % f'<div class=q>{e(s["text"])}</div>']
    elif s["type"] in ("chat", "bars", "split", "pick", "steps"):
        parts = [a % ((f'<div class=k>{e(s["kicker"])}</div>' if s.get("kicker") else "") + f'<div class=h>{e(s["title"])}</div>')]
        if s["type"] == "chat": parts.append('<div class=ph>' + chat(s["msgs"]).replace("[[", "<mark>").replace("]]", "</mark>") + '</div>')
        if s["type"] == "bars": parts += [f'<div class="a r"><p>{e(n)}</p><div style="width:{max(w, 24)}%;background:{c}">{e(v)}</div></div>' for n, v, w, c in s["rows"]]
        if s["type"] == "split": parts.append('<div class="a sp">' + "".join(f'<div><b>{e(h)}</b>' + "".join(f'<span>{e(x)}</span>' for x in xs) + '</div>' for h, xs in s["cols"]) + '</div>')
        if s["type"] in ("pick", "steps"): parts += [f'<div class="a o {"" if s.get("right") is None else "ok" if s["right"] == i else "no"}"><i>{"ABC"[i] if s["type"] == "pick" else i + 1}</i><span>{e(x)}</span></div>' for i, x in enumerate(s["items"])]
        if s.get("src"): parts.append(a % f'<div class=src>{e(s["src"])}</div>')
    elif s["type"] != "count":
        parts += [a % f'<div class=k>{e(s["kicker"])}</div><h1>{e(s["title"])}</h1>', a % f'<div class=t>{e(s["text"])}</div>']
        if s["type"] == "end": parts.append(a % '<div class=u>pehchaancareers.in</div>')
    return f'<style>{CSS}body{{background:{s["bg"]}}}</style><div class=b><img src="data:image/svg+xml;base64,{logo}">Pehchaan Careers</div><div class=w>{"".join(parts)}</div>'
JS = """f=>document.querySelectorAll('.a').forEach((x,i)=>{let p=Math.min(1,Math.max(0,(f-i*5)/11));p=1-Math.pow(1-p,3);x.style.opacity=p;x.style.transform=`translateY(${(1-p)*60}px)`})"""
def music(path, sec):
    sr = 44100; out = np.zeros(int(sr * (sec + 3))); rng = np.random.default_rng(7)
    def note(at, f, d, v):
        t = np.arange(int(sr * d)) / sr
        w = (np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t) + .12*np.sin(6*np.pi*f*t)) * np.exp(-3.2*t/d) * np.minimum(1, t/.012)
        i = int(at * sr); w = w[:max(0, len(out) - i)]; out[i:i+len(w)] += v * w
    chords = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)]
    bar, k = 2.4, 0
    while k * bar < sec:
        c = chords[k % 4]; note(k*bar, c[0]/2, 2.4, .5)
        for j in range(8): note(k*bar + j*.3, c[[0,1,2,1][j % 4]] * (2 if j % 4 == 2 or rng.random() < .25 else 1), 1.1, .22)
        k += 1
    out = out[:int(sr*sec)]; n = int(sr*1.5); out[-n:] *= np.linspace(1, 0, n)
    with wave.open(str(path), "wb") as w:
        w.setparams((1, 2, sr, 0, "NONE", "")); w.writeframes((out/np.abs(out).max()*.5*32767).astype("<i2").tobytes())
with sync_playwright() as p, tempfile.TemporaryDirectory() as d:
    d = pathlib.Path(d); b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920}); names = []
    if check: check.mkdir(parents=True, exist_ok=True)
    for n, s in enumerate(spec):
        pg.set_content(page(s)); pg.evaluate("document.fonts.ready.then(()=>1)")
        # Long text: make it slightly smaller until it stays clear of the app buttons.
        box = pg.evaluate("""()=>{const b=()=>document.querySelector('.w').getBoundingClientRect().bottom,h=document.querySelector('h1,.q,.n')||document.createElement('i'),c=document.querySelectorAll('.c span,.m,.o,.sp span,.h');
          for(let k=0;k<9&&b()>1560;k++){h.style.fontSize=(110-k*4)+'px';c.forEach(x=>x.style.fontSize=(parseFloat(getComputedStyle(x).fontSize)-1.6)+'px')}return b()}""")
        if box > 1560: sys.exit(f"Scene {n+1}: too much text, it goes under the app buttons. Shorten it.")
        if check: pg.screenshot(path=check / f"{n+1}.png"); continue
        out = d / f"{n}.mp4"; names.append(f"file '{out}'")
        ff = subprocess.Popen(["ffmpeg","-v","error","-y","-f","image2pipe","-framerate",str(FPS),"-c:v","mjpeg","-i","-","-vf",
            f"tpad=stop_mode=clone:stop_duration={s['sec']},trim=duration={s['sec']},format=yuv420p","-r",str(FPS),"-c:v","libx264","-crf","20","-preset","fast",str(out)], stdin=subprocess.PIPE)
        for f in range(1 if n == 0 else 0, (MOVE if s['type'] != 'chat' else 14 + 5 * len(s['msgs']) + 5) + 1):
            pg.evaluate(JS, 99 if n == 0 else f); ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
            if n == 0: break
        ff.stdin.close()
        if ff.wait(): sys.exit("ffmpeg failed")
    b.close()
    if not check:
        (d/"l.txt").write_text("\n".join(names)); music(d/"m.wav", sum(s["sec"] for s in spec))
        subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",str(d/"l.txt"),"-i",str(d/"m.wav"),"-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","128k","-shortest","-movflags","+faststart",sys.argv[2]], check=True)
