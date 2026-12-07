"""Régression Matis : vrais handlers + coque, profil isolé, zéro écriture cloud.
Usage: uv run --with playwright python tests/matis_marposs_browser.py URL [CSV]
URL peut aussi être le chemin d'un dist/ local. Chrome installé requis.
"""
import functools
import http.server
import json
import pathlib
import sys
import threading
from playwright.sync_api import sync_playwright

target = sys.argv[1]
source = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
csv = source.read_text(encoding="utf-8-sig") if source else "02/12/26 00/02/12;0,021\n03/12/26 00/00/10;0,015"
expected = len([line for line in csv.splitlines() if line.strip()])
server = None
if pathlib.Path(target).is_dir():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=target))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    target = "http://127.0.0.1:%s/bilan_economique.html" % server.server_port
checks = []
def check(name, actual, wanted):
    checks.append({"name": name, "pass": actual == wanted, "actual": actual, "expected": wanted})

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe", headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1000}, service_workers="block")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*.supabase.co/**", lambda r: r.abort())
    page.goto(target, wait_until="networkidle")
    page.evaluate("""() => {
      saveData=()=>{};
      dialogueAlerte=message=>{window.lastAlert=message;return Promise.resolve()};
      dialogueConfirmer=()=>Promise.resolve(true);
      const sc=normalizeScenario({id:'matis-fixture',name:'Régression Marposs',outils:[],essais:[{id:'essai-a'},{id:'essai-b'}]});
      getActiveOp().scenarios=[sc]; data=getActiveOp().scenarios; activeId=sc.id;
      essaisOuverts=new Set(sc.essais.map(e=>sc.id+'|'+e.id));
      fermerPanneaux(); render(); window.testSc=sc;
    }""")
    page.wait_for_timeout(200)
    def card(i):
        return page.locator("#scenarioDetail .essai-card").nth(i)
    def expose(i):
        c = card(i)
        c.evaluate("e=>e.open=true")
        if not c.locator(".essai-body").evaluate("e=>e.classList.contains('spk-plus')"):
            c.locator(".spk-essai-plus").evaluate("e=>e.click()")
        c.locator(".marposs-block").evaluate("e=>e.open=true")
        page.wait_for_timeout(80)
        return c
    def state():
        return page.evaluate("testSc.essais.map(e=>({rows:e.marpossListe[0].releves.length,jour:e.marpossListe[0].jour}))")
    def click(i, selector):
        card(i).locator(selector).evaluate("e=>e.click()")
        page.wait_for_timeout(120)
    def field(i, name, value):
        card(i).locator('[data-marposs-field="'+name+'"]').evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}", value)
        page.wait_for_timeout(120)
    expose(0)
    expose(1)
    check("fixture legacy : deux identifiants mj1", page.evaluate("testSc.essais.map(e=>e.marpossListe[0].id)"), ["mj1", "mj1"])
    card(1).locator(".marposs-paste").evaluate("(e,text)=>{e.value=text;e.dispatchEvent(new Event('input',{bubbles:true}))}", csv)
    click(1, ".marposs-import")
    check("collage : seul essai B reçoit le CSV", [s['rows'] for s in state()], [0, expected])
    check("jour prérempli depuis les mesures", state()[1]['jour'], "2026-12-02")
    check("Plus reste ouvert après import", card(1).locator(".essai-body").evaluate("e=>e.classList.contains('spk-plus')"), True)
    check("pas de faux rejet de format", page.evaluate("window.lastAlert.includes('Aucune ligne')"), False)
    check("première heure avec secondes", page.evaluate("testSc.essais[1].marpossListe[0].releves[0].heure"), "00:02:12")
    check("passage minuit conserve la date", page.evaluate("testSc.essais[1].marpossListe[0].releves.at(-1).date"), "2026-12-03")
    check("décimale française conservée", page.evaluate("testSc.essais[1].marpossListe[0].releves[0].valeur"), "0.021")
    expose(1)
    date = card(1).locator('[data-marposs-field="jour"]')
    date.fill("2026-12-03")
    # La saisie complète ne détache pas l'input avant la sortie du champ.
    check("date : focus conservé pendant saisie", date.evaluate("e=>document.activeElement===e"), True)
    date.evaluate("e=>{window.dateNode=e;e.dispatchEvent(new Event('change',{bubbles:true}))}")
    check("date : pas de reconstruction sur change", page.evaluate("window.dateNode.isConnected"), True)
    date.press("Tab")
    page.wait_for_timeout(200)
    check("date vise B, pas A", [s['jour'] for s in state()], ["", "2026-12-03"])
    check("Plus reste ouvert après date", card(1).locator(".spk-essai-plus").get_attribute("aria-expanded"), "true")
    check("Marposs reste ouvert après date", card(1).locator(".marposs-block").evaluate("e=>e.open"), True)
    field(1, "debut", "23:30")
    field(1, "fin", "00:30")
    field(1, "tol", "0,05")
    field(1, "tolMin", "-0,01")
    field(1, "defaut", "ve")
    check("tous champs visent B", page.evaluate("testSc.essais.map(e=>['debut','fin','tol','tolMin','defaut'].map(k=>e.marpossListe[0][k]||''))"), [["", "", "", "", ""], ["23:30", "00:30", "0,05", "-0,01", "ve"]])
    # Année partielle : ne doit ni écraser la date valide, ni détruire le nœud.
    date = card(1).locator('[data-marposs-field="jour"]')
    date.evaluate("e=>{window.dateNode=e;e.value='0002-12-03';e.dispatchEvent(new Event('change',{bubbles:true}))}")
    check("année partielle ignorée", state()[1]['jour'], "2026-12-03")
    check("année partielle : champ vivant", page.evaluate("window.dateNode.isConnected"), True)
    date.evaluate("e=>e.value='2026-12-03'")
    # Réimportation, délimiteur Excel ; le choix manuel du jour reste intact.
    card(1).locator(".marposs-paste").evaluate("(e,text)=>e.value=text", csv.replace(";", "\t"))
    click(1, ".marposs-import")
    check("Excel TSV + date manuelle", state(), [{"rows": 0, "jour": ""}, {"rows": expected, "jour": "2026-12-03"}])
    check("jour manuel prioritaire même si une autre journée a plus de mesures", page.evaluate("""() => {
      const ex={jour:'2026-12-03',debut:'00:00',fin:'01:00',releves:parseMarpossPaste('02/12/26 00/02/12;0,021\\n02/12/26 00/04/12;0,03\\n03/12/26 00/00/10;0,015').rows};
      const st=marpossStats(ex); return [st.nbEssai,st.moyenneEssai];
    }"""), [1, 0.015])
    check("jour manuel sans mesures reste vide, sans bascule silencieuse", page.evaluate("""() => {
      const ex={jour:'2026-12-04',debut:'00:00',fin:'01:00',releves:parseMarpossPaste('02/12/26 00/02/12;0,021').rows};
      return marpossStats(ex).nbEssai;
    }"""), 0)
    page.evaluate("document.activeElement.blur()")
    page.wait_for_timeout(200)
    expose(1)
    card(1).locator('[data-marposs-field="tol"]').focus()
    check("précondition : focus posé sur B", page.evaluate("document.activeElement.closest('.essai-card')?.getAttribute('data-essai-id')"), "essai-b")
    page.evaluate("render()")
    page.wait_for_timeout(200)
    check("focus reste sur B malgré mj1 répété", page.evaluate("document.activeElement.closest('.essai-card')?.getAttribute('data-essai-id')"), "essai-b")
    # Fichier puis dépôt : B possède mj1 comme A, aucune migration d'ID nécessaire.
    upload = {"name": "Classeur2.csv", "mimeType": "text/csv", "buffer": csv.encode()}
    card(1).locator(".marposs-file").set_input_files(upload)
    page.wait_for_timeout(400)
    check("import CSV local cible B", [s['rows'] for s in state()], [0, expected])
    card(1).locator(".marposs-paste").evaluate("""(e,text)=>{
      const dt=new DataTransfer();dt.items.add(new File([text],'Classeur2.csv',{type:'text/csv'}));
      e.dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer:dt}));
    }""", csv)
    page.wait_for_timeout(400)
    check("dépôt CSV cible B", [s['rows'] for s in state()], [0, expected])
    # A reçoit un témoin ; vider B doit préserver ce témoin.
    expose(0).locator(".marposs-paste").fill("02/12/26 12/34/56;0,012")
    click(0, ".marposs-import")
    click(1, ".marposs-clear")
    check("vider B ne vide pas A", [s['rows'] for s in state()], [1, 0])
    click(1, ".spk-essai-plus")
    page.evaluate("render()")
    page.wait_for_timeout(200)
    check("Plus fermé explicitement reste fermé", card(1).locator(".spk-essai-plus").get_attribute("aria-expanded"), "false")
    check("Plus A reste indépendant et ouvert", card(0).locator(".spk-essai-plus").get_attribute("aria-expanded"), "true")
    check("zéro erreur JavaScript", errors, [])
    expose(1)
    card(1).locator(".marposs-ex").scroll_into_view_if_needed()
    screenshot = pathlib.Path(__file__).parent / "matis-marposs-verification.png"
    page.screenshot(path=str(screenshot), full_page=False)
    browser.close()
if server:
    server.shutdown()
print(json.dumps({"url": target, "rows": expected, "checks": checks, "passed": sum(t['pass'] for t in checks), "total": len(checks)}, ensure_ascii=False, indent=2))
if not all(t['pass'] for t in checks):
    sys.exit(1)
