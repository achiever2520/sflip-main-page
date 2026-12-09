"""S-Flip local QA: zero console errors, zero horizontal overflow, all images loaded,
links and motion working, plus screenshots for review.

Run:
  export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/pw
  python3 verify.py
"""
import http.server
import socketserver
import threading
import functools
import json
import shutil
import sys
from playwright.sync_api import sync_playwright

ROOT = "/workspace/projects/sflip"
SHOTS = "/workspace/downloads"
PORT = 8792


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


class Server(socketserver.TCPServer):
    allow_reuse_address = True


def serve():
    handler = functools.partial(Quiet, directory=ROOT)
    httpd = Server(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def audit(page, label, width, height, results):
    errors = []
    page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    resp = page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    page.wait_for_timeout(1200)

    # scroll through so lazy images load and reveal animations settle
    page.evaluate("""async () => {
      const h = document.documentElement.scrollHeight;
      const step = Math.round(window.innerHeight * 0.6);
      for (let y = 0; y < h; y += step) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
      window.scrollTo(0, h); await new Promise(r => setTimeout(r, 400));
      window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 500));
    }""")
    page.wait_for_timeout(900)

    r = page.evaluate("""() => {
      const de = document.documentElement;
      const over = [];
      document.querySelectorAll('body *').forEach(el => {
        const b = el.getBoundingClientRect();
        if (b.width === 0) return;
        if (b.right > de.clientWidth + 1 || b.left < -1) {
          if (el.closest('.marquee')) return;
          over.push(el.tagName + '.' + (el.className || '').toString().split(' ')[0] + ' ' + Math.round(b.left) + '..' + Math.round(b.right));
        }
      });
      // clipped text: an element whose content is wider than the box that clips it
      const clipped = [];
      document.querySelectorAll('.hero-h span, .btn, .hero-meta b, .tier h3, .pnum, .pk, .bp-amount b').forEach(el => {
        if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) {
          clipped.push((el.className || el.tagName) + ' ' + el.scrollWidth + '>' + el.clientWidth + ' "' + el.textContent.trim().slice(0, 40) + '"');
        }
      });
      // any Korean text left in a rendered English page
      const hangul = [];
      const re = /[\\uAC00-\\uD7A3\\u1100-\\u11FF\\u3130-\\u318F]/;
      document.querySelectorAll('body *').forEach(el => {
        if (!el.children.length && re.test(el.textContent)) hangul.push(el.textContent.trim().slice(0, 40));
      });
      return {
        scrollW: de.scrollWidth,
        clientW: de.clientWidth,
        bodyScrollW: document.body.scrollWidth,
        overflow: over.slice(0, 12),
        clipped: clipped.slice(0, 12),
        hangul: hangul.slice(0, 12),
        docH: de.scrollHeight,
        fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight).slice(0, 10),
        fontReady: document.fonts.status,
        h1Size: getComputedStyle(document.querySelector('.hero-h')).fontSize,
        h2Size: getComputedStyle(document.querySelector('.head-grid h2')).fontSize,
        title: document.title,
        lang: document.documentElement.lang,
        marqueeAnim: getComputedStyle(document.querySelector('.marquee-track')).animationName + ' ' + getComputedStyle(document.querySelector('.marquee-track')).animationDuration,
        links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
        imgs: [...document.images].filter(i => i.getAttribute('src')).map(i => ({src: i.currentSrc.split('/').pop() || i.getAttribute('src').split('/').pop(), ok: i.complete && i.naturalWidth > 0})),
        sections: [...document.querySelectorAll('section[id]')].map(s => s.id),
      };
    }""")

    cv = page.evaluate("""async () => {
      const t = document.querySelector('.marquee-track');
      const a = getComputedStyle(t).transform;
      await new Promise(r => setTimeout(r, 900));
      const b = getComputedStyle(t).transform;
      const bar = document.querySelector('[data-progress]').style.transform;
      return {moved: a !== b, bar};
    }""")

    # nav anchor test (desktop only; mobile uses the drawer)
    page.evaluate("window.scrollTo(0,0)")
    if page.is_visible('.nav-links a[href="#program"]'):
        page.click('.nav-links a[href="#program"]')
        page.wait_for_timeout(1200)
        scrolled_to = page.evaluate("Math.round(window.scrollY)")
        nav_active = page.evaluate("!!document.querySelector('.nav-links a.active')")
    else:
        scrolled_to, nav_active = None, None

    results[label] = {
        "status": resp.status if resp else None,
        "scrollWidth": r["scrollW"], "clientWidth": r["clientW"],
        "bodyScrollWidth": r["bodyScrollW"],
        "overflow": r["overflow"], "clipped": r["clipped"], "hangul": r["hangul"],
        "docHeight": r["docH"],
        "fontsLoaded": len(r["fonts"]), "fonts": r["fonts"], "fontStatus": r["fontReady"],
        "h1": r["h1Size"], "h2": r["h2Size"], "title": r["title"], "lang": r["lang"],
        "marquee": r["marqueeAnim"],
        "marqueeMoved": cv["moved"], "progressBar": cv["bar"],
        "sections": r["sections"],
        "badImages": [i for i in r["imgs"] if not i["ok"]],
        "imageCount": len(r["imgs"]),
        "hrefs": sorted(set(r["links"])),
        "emptyHref": [h for h in r["links"] if not h or h == "#"],
        "clickScrollY": scrolled_to, "navActiveAfterClick": nav_active,
        "errors": errors,
    }

    interact = {}
    if width >= 1000:
        # magnetic CTA
        page.evaluate("window.scrollTo(0,0)")
        page.wait_for_timeout(400)
        box = page.locator('.hero-cta .btn-red').bounding_box()
        page.mouse.move(box["x"] + box["width"] / 2 - 18, box["y"] + box["height"] / 2 - 4)
        page.wait_for_timeout(60)
        page.mouse.move(box["x"] + box["width"] / 2 + 14, box["y"] + box["height"] / 2 + 6, steps=4)
        page.wait_for_timeout(250)
        interact["magnetic"] = page.evaluate("getComputedStyle(document.querySelector('.hero-cta .btn-red')).transform")
        # 3D tilt on a proof card (pause the marquee, then aim at a card inside the viewport)
        page.locator("#proof").scroll_into_view_if_needed()
        page.wait_for_timeout(600)
        page.evaluate("document.querySelectorAll('.marquee-track').forEach(t => { t.style.animationPlayState = 'paused'; })")
        pos = page.evaluate("""() => {
          const cards = [...document.querySelectorAll('.pcard')];
          for (const c of cards) {
            const r = c.getBoundingClientRect();
            if (r.left > 80 && r.right < window.innerWidth - 80 && r.top > 110 && r.top < window.innerHeight - 220) {
              c.setAttribute('data-tilt-test', '1');
              return {x: r.left + r.width / 2, y: r.top + 110};
            }
          }
          return null;
        }""")
        if pos:
            page.mouse.move(pos["x"] - 20, pos["y"] - 30)
            page.mouse.move(pos["x"], pos["y"], steps=5)
            page.wait_for_timeout(350)
            interact["tilt"] = page.evaluate("getComputedStyle(document.querySelector('[data-tilt-test]')).transform")
        else:
            interact["tilt"] = "no-card-in-view"
        interact["heroLine"] = page.evaluate("getComputedStyle(document.querySelector('.hero-h .mask > span')).transform")
        page.evaluate("document.querySelectorAll('.marquee-track').forEach(t => { t.style.animationPlayState = ''; })")
        page.evaluate("window.scrollTo(0, 600)")
        page.wait_for_timeout(300)
        interact["progress"] = page.evaluate("document.querySelector('[data-progress]').style.transform")
        interact["navSolidAfterScroll"] = page.evaluate("document.querySelector('[data-nav]').classList.contains('scrolled')")
        # every reveal becomes visible when its section scrolls into view naturally
        hidden = []
        for sid in ["proof", "story", "program", "products", "reviews", "free", "contact"]:
            page.locator(f"#{sid}").scroll_into_view_if_needed()
            page.wait_for_timeout(900)
            missing = page.evaluate("""(sid) => [...document.querySelectorAll('#' + sid + ' .reveal')].filter(e => !e.classList.contains('in')).length""", sid)
            if missing:
                hidden.append(f"{sid}:{missing}")
        interact["revealPending"] = hidden
        page.evaluate("window.scrollTo(0,0)")
        page.wait_for_timeout(200)

    reveal_stats = page.evaluate("""() => {
      const all = [...document.querySelectorAll('.reveal')];
      return {total: all.length, shown: all.filter(e => e.classList.contains('in')).length};
    }""")

    page.evaluate("window.scrollTo(0,0)")
    page.wait_for_timeout(800)
    page.screenshot(path=f"{SHOTS}/sflip_{label}_viewport.png")

    # settle every reveal + drop the fixed nav for the documentation shots
    page.evaluate("""() => {
      document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));
      const nav = document.querySelector('[data-nav]'); if (nav) nav.style.display = 'none';
      document.querySelectorAll('.marquee-track').forEach(t => { t.style.animationPlayState = 'paused'; });
    }""")
    page.wait_for_timeout(1100)
    page.screenshot(path=f"{SHOTS}/sflip_{label}_full.png", full_page=True)
    results[label]["reveal"] = reveal_stats
    results[label]["interact"] = interact
    for sid in r["sections"]:
        try:
            page.locator(f"#{sid}").screenshot(path=f"{SHOTS}/sflip_sec_{label}_{sid}.png")
        except Exception as e:
            print("shot fail", sid, e, file=sys.stderr)
    return results


def main():
    httpd = serve()
    results = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        # desktop
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1, locale="en-US")
        page = ctx.new_page()
        audit(page, "desktop", 1440, 900, results)
        ctx.close()

        # mobile
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1,
                                  is_mobile=True, has_touch=True, locale="en-US",
                                  user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
        page = ctx.new_page()
        audit(page, "mobile", 390, 844, results)
        # mobile drawer test
        page.evaluate("window.scrollTo(0,0); document.querySelector('[data-nav]').style.display=''; document.querySelectorAll('.marquee-track').forEach(t => { t.style.animationPlayState = ''; })")
        page.wait_for_timeout(400)
        page.click('[data-burger]')
        page.wait_for_timeout(700)
        drawer_open = page.evaluate("document.querySelector('[data-drawer]').classList.contains('open') && document.body.classList.contains('lock')")
        page.screenshot(path=f"{SHOTS}/sflip_mobile_menu.png")
        page.click('.drawer-nav a[href="#contact"]')
        page.wait_for_timeout(1400)
        drawer_closed = page.evaluate("document.querySelector('[data-burger]').getAttribute('aria-expanded') === 'false'")
        contact_y = page.evaluate("Math.round(window.scrollY)")
        page.screenshot(path=f"{SHOTS}/sflip_mobile_contact.png")
        results["mobile"]["drawer"] = {"open": drawer_open, "closed": drawer_closed, "contactScrollY": contact_y}
        ctx.close()
        browser.close()
    httpd.shutdown()
    # brief-specified deliverable screenshots
    shutil.copyfile(f"{SHOTS}/sflip_desktop_full.png", f"{SHOTS}/sflip_desktop.png")
    shutil.copyfile(f"{SHOTS}/sflip_mobile_full.png", f"{SHOTS}/sflip_mobile.png")
    with open("/workspace/projects/sflip/.qa-report.json", "w") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    print(json.dumps(results, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
