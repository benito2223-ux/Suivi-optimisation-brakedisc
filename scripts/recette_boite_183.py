# -*- coding: utf-8 -*-
"""Recette visuelle + import réel du seed — Boîte à Fernand (v4.183.0).
Usage : python scripts/recette_boite_183.py
Sortie : outils/captures_183/*.png + mesures sur stdout (1440 et 390).
Le harnais est aveugle au rendu : cette recette vérifie l'écran, l'exclusivité
des surfaces (4.100.4, au DOM) et l'import réel du fichier seed fourni.
"""
import os, sys, json
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(os.path.dirname(ICI), "dist", "bilan_economique.html")
SEED = os.path.join(os.path.dirname(ICI), "Hermes Version", "SEED_NOMENCLATURE_BOITE_A_FERNAND_v1.json")
SORTIE = os.path.join(os.path.dirname(ICI), "outils", "captures_183")
os.makedirs(SORTIE, exist_ok=True)

echecs = []

def verifier(nom, ok, detail=""):
    print(("  ok  " if ok else "  ECHEC ") + nom + ("" if ok else " — " + str(detail)))
    if not ok: echecs.append(nom)

def mesures(page):
    return page.evaluate("""() => {
      const res = {};
      res.scrollW = document.documentElement.scrollWidth;
      res.clientW = document.documentElement.clientWidth;
      res.deborde = res.scrollW > res.clientW + 1;
      const pan = document.getElementById("cataloguePanel");
      res.catalogueVisible = !!pan && !pan.hidden;
      if (pan && !pan.hidden) {
        const r = pan.getBoundingClientRect();
        res.panelDansViewport = r.left >= -1 && r.right <= res.clientW + 1;
        res.panelScrollDeborde = pan.scrollWidth > pan.clientWidth + 1;
      }
      return res;
    }""")

def parcours(page, largeur, hauteur, tag):
    page.set_viewport_size({"width": largeur, "height": hauteur})
    page.goto("file:///" + DIST.replace("\\", "/"))
    page.wait_for_timeout(1200)

    # 1. l'onglet Boîte à Fernand s'ouvre depuis le panneau catalogue
    page.evaluate("ouvrirCatalogue()")
    page.wait_for_timeout(200)
    page.click('[data-boite-onglet="nomenclature"]')
    page.wait_for_timeout(200)
    m = mesures(page)
    verifier("[%s] onglet Boîte visible, aucun débord (page %s)" % (tag, largeur), m["catalogueVisible"] and not m["deborde"], m)
    verifier("[%s] pas de débord interne du panneau" % tag, not m.get("panelScrollDeborde", True), m)
    page.screenshot(path=os.path.join(SORTIE, "%s_boite_vide_%d.png" % (tag, largeur)))

    # 2. IMPORT RÉEL du fichier seed (le vrai fichier, via l'input du bouton)
    page.set_input_files("#boiteFichierJSON", SEED)
    page.wait_for_timeout(600)
    compte = page.evaluate("""() => ({
      outils: nomenclature.outils.length,
      machines: [...new Set(nomenclature.outils.map(o => o.machine))],
      aVerifier: nomenclature.outils.every(o => o.statut === "a_verifier"),
      composants: nomenclature.outils.reduce((n,o) => n + o.logements.reduce((n2,l) => n2 + (l.composants||[]).length, 0), 0),
      articles: nomenclature.articles.length,
      emags: nomenclature.outils.filter(o => o.machine === "EMAG").length,
      hessapp: nomenclature.outils.filter(o => o.machine === "HESSAPP").length,
      pci: nomenclature.outils.filter(o => o.machine === "PCI").length
    })""")
    verifier("[%s] import réel du seed : 8 outils (5 EMAG, 2 HESSAPP, 1 PCI), tous a_verifier, 0 composant pré-rempli" % tag,
             compte["outils"] == 8 and compte["emags"] == 5 and compte["hessapp"] == 2 and compte["pci"] == 1 and
             compte["aVerifier"] and compte["composants"] == 0 and compte["articles"] == 0, compte)
    page.screenshot(path=os.path.join(SORTIE, "%s_boite_seed_%d.png" % (tag, largeur)))

    # 3. recherche bidirectionnelle : ref espacée, compacte, outil, porteur partagé
    def chercher(q):
        page.fill("#boiteRecherche", q)
        page.wait_for_timeout(150)
        return page.evaluate("""() => {
          const z = document.getElementById("boiteResultats");
          return { html: z ? z.innerHTML : "", boutons: [...(z ? z.querySelectorAll('[data-boite-aller-outil]') : [])].map(b => b.textContent.trim()) };
        }""")
    r1 = chercher("Z 000 546 844")
    verifier("[%s] recherche ref espacée « Z 000 546 844 » → fiche T541" % tag, "T541" in r1["html"], r1["boutons"])
    r2 = chercher("Z000546844")
    verifier("[%s] recherche compacte « Z000546844 » → même fiche" % tag, "T541" in r2["html"], r2["boutons"])
    r3 = chercher("Z000544226")
    verifier("[%s] porteur partagé « Z000544226 » → T513 (alias T413/T546)" % tag, "T513" in r3["html"], r3["boutons"])
    r4 = chercher("T541")
    verifier("[%s] recherche par outil « T541 » → fiche outil" % tag, "T541" in r4["html"], r4["boutons"])
    page.screenshot(path=os.path.join(SORTIE, "%s_boite_recherche_%d.png" % (tag, largeur)))

    # 4. clic « Ouvrir la fiche » depuis un résultat → fiche outil, plus de recherche
    page.click('#boiteResultats [data-boite-aller-outil]')
    page.wait_for_timeout(250)
    cible = page.evaluate("""() => ({
      outil: !!document.querySelector('[data-boite-outil]'),
      recherche: document.getElementById("boiteRecherche").value,
      ficheT541: (document.body.innerText.indexOf("T541") !== -1)
    })""")
    verifier("[%s] clic résultat → fiche outil, champ de recherche vidé" % tag,
             cible["outil"] and cible["recherche"] == "" and cible["ficheT541"], cible)

    # 5. Ctrl+K : entrée nomenclature-outil, le clic ouvre l'onglet Boîte (exclusivité)
    page.evaluate("ouvrirRecherche()")
    page.fill("#searchInput", "T541")
    page.wait_for_timeout(250)
    palette = page.evaluate("""() => {
      const items = [...document.querySelectorAll('#searchResults .search-item')];
      const nom = items.find(b => b.querySelector('.search-type') && b.querySelector('.search-type').textContent.indexOf('nomenclature') !== -1);
      return { total: items.length, nomPresent: !!nom, type: nom ? nom.querySelector('.search-type').textContent : null };
    }""")
    verifier("[%s] palette Ctrl+K : entrée nomenclature-outil présente" % tag, palette["nomPresent"], palette)
    # le go() du premier résultat ouvre le panneau catalogue PAR-DESSUS la palette :
    # le clic est dispatché au DOM (le pointeur de la palette serait recouvert aussitôt)
    page.evaluate("document.querySelector('#searchResults .search-item').click()")
    page.wait_for_timeout(350)
    nav = page.evaluate("""() => ({
      catalogue: !document.getElementById("cataloguePanel").hidden,
      search: document.getElementById("searchPanel").hidden,
      ongletNomen: !!document.querySelector('[data-boite-onglet="nomenclature"].actif')
    })""")
    verifier("[%s] clic palette → onglet Boîte ouvert, palette refermée (exclusivité DOM)" % tag,
             nav["catalogue"] and nav["search"] and nav["ongletNomen"], nav)

    # 6. Carte Atelier : la tuile machine porte l'accès nomenclature, le clic referme la carte
    page.evaluate("ouvrirCarte()")
    page.wait_for_timeout(300)
    carte = page.evaluate("""() => {
      const tuiles = [...document.querySelectorAll('[data-ca-nomen]')];
      return { boutons: tuiles.map(b => b.getAttribute('data-ca-nomen')), carteOuverte: !document.getElementById("cartePanel").hidden };
    }""")
    verifier("[%s] Carte : tuile machine porte « Nomenclature » (au moins une)" % tag,
             carte["carteOuverte"] and len(carte["boutons"]) >= 1, carte)
    page.click('[data-ca-nomen]')
    page.wait_for_timeout(350)
    apres = page.evaluate("""() => ({
      carte: document.getElementById("cartePanel").hidden,
      catalogue: !document.getElementById("cataloguePanel").hidden,
      filtre: document.body.innerText.indexOf("Filtré :") !== -1
    })""")
    verifier("[%s] clic tuile → Carte refermée, Boîte ouverte filtrée sur la machine" % tag,
             apres["carte"] and apres["catalogue"] and apres["filtre"], apres)
    page.click('[data-boite-reset-machine]')
    page.wait_for_timeout(200)

    m2 = mesures(page)
    verifier("[%s] après navigation croisée : toujours aucun débord (page %s)" % (tag, largeur), not m2["deborde"], m2)
    page.screenshot(path=os.path.join(SORTIE, "%s_boite_fiche_%d.png" % (tag, largeur)))

with sync_playwright() as p:
    navigateur = p.chromium.launch()
    page = navigateur.new_page()
    page.on("pageerror", lambda e: echecs.append("erreur console : %s" % e))
    parcours(page, 1440, 900, "desktop")
    parcours(page, 390, 844, "mobile")
    navigateur.close()

print("")
if echecs:
    print("RECETTE : %d échec(s) — %s" % (len(echecs), " ; ".join(echecs)))
    sys.exit(1)
print("RECETTE : tout est vert (desktop 1440 + mobile 390, captures dans outils/captures_183/)")
