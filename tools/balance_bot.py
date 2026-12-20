"""Test-Bot: spielt automatisch mehrere Läufe und meldet, wie weit er kommt und ob Fehler auftreten.
Er spielt bewusst simpel (immer die erste spielbare Karte, zufällige Wege) – die Zahlen sind ein Vergleichswert
zwischen Versionen, kein Maß für gutes Spielen.
Voraussetzung: pip install playwright && playwright install chromium
Aufruf im Projektordner:  python3 tools/balance_bot.py 5        (5 Läufe)
                          python3 tools/balance_bot.py 3 Paladin (3 Läufe mit einem bestimmten Helden)"""
import sys, os, random, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 else 3
HERO = sys.argv[2] if len(sys.argv) > 2 else None  # Name des Helden, sonst der erste

def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=ROOT)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

def play(pg, seed):
    random.seed(seed)
    J = lambda e: e.evaluate('e=>e.click()')
    for _ in range(4000):  # lange Läufe (bis zum Boss) brauchen über 1500 Schritte
        pg.wait_for_timeout(80)
        try:
            if pg.query_selector('.ov'): J(pg.query_selector('.ov .btn')); continue
            if pg.query_selector('.heroes .opt'):
                hs = pg.query_selector_all('.heroes .opt')
                J(next((x for x in hs if HERO and HERO in x.inner_text()), hs[0])); continue
            if pg.query_selector('.node.reach'): J(random.choice(pg.query_selector_all('.node.reach'))); continue
            if pg.query_selector('.combat'):
                eb = pg.query_selector('.ctrl .btn'); t = eb.inner_text()
                if eb.is_disabled() and 'Abwerfen' not in t: pg.wait_for_timeout(300); continue
                if 'Abwerfen' in t:
                    for c in pg.query_selector_all('.hand .card'):
                        if not pg.query_selector('.ctrl .btn').is_disabled(): break
                        b = c.bounding_box(); pg.mouse.click(b['x'] + 8, b['y'] + 70); pg.wait_for_timeout(40)
                    J(pg.query_selector('.ctrl .btn')); continue
                ok = [c for c in pg.query_selector_all('.hand .card') if 'off' not in c.get_attribute('class')]
                if ok:
                    b = ok[0].bounding_box(); pg.mouse.click(b['x'] + 8, b['y'] + 70); pg.wait_for_timeout(50)
                    pb = pg.query_selector('.detail .btn.gold')
                    J(pb if pb and not pb.is_disabled() else pg.query_selector('.detail .btn')); continue
                J(eb); continue
            txt = pg.inner_text('#app')
            if 'Gefallen' in txt or ('Sieg' in txt and 'Neuer Lauf' in txt):
                return txt.split('\n')[:3]
            if pg.query_selector('.upg .btn'): J(pg.query_selector('.upg .btn')); continue
            if pg.query_selector('.scr .grid .card'):
                J(pg.query_selector('.scr .grid .card')); pg.wait_for_timeout(40); J(pg.query_selector('.scr .btn.gold')); continue
            opts = [o for o in pg.query_selector_all('.opt') if not o.is_disabled()]
            if opts: J(opts[0]); continue
            btns = pg.query_selector_all('.scr .btn, .title .btn')
            if btns: J(btns[-1])
        except Exception:
            continue
    return ['Abbruch (zu viele Schritte)']

srv = serve(); url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
with sync_playwright() as p:
    b = p.chromium.launch()
    for i in range(RUNS):
        pg = b.new_page(viewport={'width': 390, 'height': 844}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url); pg.wait_for_timeout(400)
        pg.evaluate("()=>localStorage.clear()"); pg.reload(); pg.wait_for_timeout(400)
        pg.click('text=Neuer Lauf')
        res = play(pg, i)
        print(f'Lauf {i + 1}:', ' | '.join(res), '| Fehler:', errs or 'keine')
        pg.close()
    b.close()
srv.shutdown()
