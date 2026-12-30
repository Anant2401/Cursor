#!/usr/bin/env python3
"""Make a 1080x1350 Instagram image in the brand style.

Usage: python3 scripts/make-post-image.py post.json assets/posts/2027-01-name.jpg
post.json: {"kicker": "...", "title": "...", "rows": [["big text", "small text"], ...], "footer": "..."}
Needs: playwright, pillow and Google Chrome. Always look at the image before posting it.
"""
import base64, html, io, json, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
post = json.load(open(sys.argv[1], encoding="utf-8"))
e = html.escape
icon = base64.b64encode((ROOT / "assets/pehchaan_icon.svg").read_bytes()).decode()
rows = "".join(f"<div class=r><b>{e(a)}</b><span>{e(b)}</span></div>" for a, b in post["rows"])
page_html = f"""<style>*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1350px;background:#085041;color:#fff;font-family:Poppins,"Noto Sans Devanagari",sans-serif;padding:80px;display:flex;flex-direction:column}}
.k{{color:#ef9f27;font-size:44px;font-weight:700}}h1{{font-size:80px;line-height:1.3;margin:16px 0 44px}}.r{{background:#fff;color:#1a1a2e;border-radius:28px;padding:30px 42px;margin-bottom:24px}}
.r b{{display:block;font-size:50px;line-height:1.35;color:#085041}}.r span{{font-size:35px;line-height:1.5;display:block;margin-top:6px}}.f{{font-size:38px;font-weight:600;margin:10px 0 24px}}
.b{{margin-top:auto;display:flex;align-items:center;gap:22px;font-size:34px}}.b img{{width:84px;border-radius:18px}}</style>
<div class=k>{e(post["kicker"])}</div><h1>{e(post["title"])}</h1>{rows}<div class=f>{e(post["footer"])}</div>
<div class=b><img src="data:image/svg+xml;base64,{icon}"><div><b>Pehchaan Careers</b><br>pehchaancareers.in</div></div>"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1080, "height": 1350})
    pg.set_content(page_html)
    pg.evaluate("document.fonts.ready")
    if pg.evaluate("document.documentElement.scrollHeight") > 1350:
        sys.exit("Too much text: shorten the title or the rows.")
    Image.open(io.BytesIO(pg.screenshot())).convert("RGB").save(sys.argv[2], quality=92)
    b.close()
