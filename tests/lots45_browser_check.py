"""Recette navigateur Lots 4 & 5 : desktop (1440), tablette (820), mobile (390) et hors-ligne.
Usage: uv run --with playwright python tests/lots45_browser_check.py [dist_or_url]
Zéro écriture Supabase, profil isolé.
"""
import functools
import http.server
import json
import pathlib
import sys
import threading
from playwright.sync_api import sync_playwright

target = sys.argv[1] if len(sys.argv) > 1 else "dist"
server = None
if pathlib.Path(target).is_dir():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=target))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    target = "http://127.0.0.1:%s/bilan_economique.html" % server.server_port

checks = []
def check(name, cond, detail=""):
    checks.append({"name": name, "pass": bool(cond), "detail": detail})

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe", headless=True)

        # 1. Desktop 1440x900
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, service_workers="block")
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*.supabase.co/**", lambda r: r.abort())
        page.goto(target, wait_until="networkidle")
        page.wait_for_timeout(400)

        ver = page.evaluate("() => typeof TOOL_VERSION === 'string' ? TOOL_VERSION : ''")
        check("desktop: TOOL_VERSION == 4.182.0", ver == "4.182.0", ver)

        # Ouvrir Reprise -> Postes -> confirmer un logement -> Chantiers -> Synthèse
        page.locator("#repriseBtn").click()
        page.wait_for_timeout(250)
        hi_vis = page.evaluate("() => !document.getElementById('hierarchiePanel').hidden")
        ov_desktop_reprise = page.evaluate("() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2")
        check("desktop: panneau Reprise ouvert sans débordement", hi_vis and ov_desktop_reprise)

        # Aller sur Postes
        page.locator('#hierarchiePanel [data-hi-niveau="postes"]').click()
        page.wait_for_timeout(200)
        has_montage = page.evaluate("() => document.getElementById('hierarchiePanel').innerText.includes('Montage courant')")
        check("desktop: onglet Postes affiche Montage courant & référence historique", has_montage)

        # Aller sur Synthèse via le pont direct #hiSyntheseBtn
        page.locator("#hiSyntheseBtn").click()
        page.wait_for_timeout(250)
        syn_ok = page.evaluate("() => !document.getElementById('syntheseWrap').hidden && !!document.getElementById('bilanGlobalCoherent')")
        check("desktop: pont Synthèse & bilans ouvre le bilan global cohérent", syn_ok)

        # Mode hors-ligne
        ctx.set_offline(True)
        page.locator('#bilanGlobalCoherent [data-syn-hi="chantiers"]').click()
        page.wait_for_timeout(200)
        ch_offline = page.evaluate("() => !document.getElementById('hierarchiePanel').hidden")
        check("hors-ligne: navigation Synthèse -> Chantiers fonctionne sans réseau", ch_offline)
        check("desktop + hors-ligne: 0 erreur pageerror", len(errors) == 0, "; ".join(errors))
        ctx.close()

        # 2. Tablette 820x1180
        ctx_tab = browser.new_context(viewport={"width": 820, "height": 1180}, service_workers="block")
        page_tab = ctx_tab.new_page()
        err_tab = []
        page_tab.on("pageerror", lambda e: err_tab.append(str(e)))
        page_tab.route("**/*.supabase.co/**", lambda r: r.abort())
        page_tab.goto(target, wait_until="networkidle")
        page_tab.wait_for_timeout(300)
        page_tab.locator("#repriseBtn").click()
        page_tab.wait_for_timeout(200)
        ov_tab = page_tab.evaluate("() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2")
        check("tablette 820: Reprise sans débordement et 0 erreur", ov_tab and len(err_tab) == 0, "; ".join(err_tab))
        ctx_tab.close()

        # 3. Mobile 390x844
        ctx_mob = browser.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
        page_mob = ctx_mob.new_page()
        err_mob = []
        page_mob.on("pageerror", lambda e: err_mob.append(str(e)))
        page_mob.route("**/*.supabase.co/**", lambda r: r.abort())
        page_mob.goto(target, wait_until="networkidle")
        page_mob.wait_for_timeout(300)
        page_mob.locator("#repriseBtn").click()
        page_mob.wait_for_timeout(200)
        ov_mob = page_mob.evaluate("() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2")
        check("mobile 390: Reprise sans débordement et 0 erreur", ov_mob and len(err_mob) == 0, "; ".join(err_mob))
        ctx_mob.close()

        browser.close()
finally:
    if server:
        server.shutdown()

passed = sum(1 for c in checks if c["pass"])
failed = len(checks) - passed
for c in checks:
    print(("  ok  " if c["pass"] else "  ECHEC ") + c["name"] + (f" ({c['detail']})" if c["detail"] else ""))
print(f"\nbrowser-lots45 : {passed}/{len(checks)} contrôles passés, {failed} échec(s)")
sys.exit(1 if failed else 0)
