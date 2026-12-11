# SPEC — Fiche « Montage / Posage » par OP (v4.184.x, à intégrer quand l'arbre est propre)

Décision Benjamin du 12/12/2026 : intégrer une fiche posage par OP dans l'onglet Programmes.
Bloquée volontairement au 12/12 : le monolithe porte un chantier en vol (754 lignes non
commitées, v4.184.2, simulateur prospectif CPP). Ne pas démarrer avant commit + build propre.

## Objectif
Relier les cotes des programmes à la réalité du bridage : montage, pression, référencement,
repère d'origine (zéro pièce). Saisie de données, quasi zéro code nouveau.

## Implantation (léger, dans l'existant)
- Champ `op.posage` (string) sur les nœuds OP de l'arbre — pattern identique à `op.nom`
  (mutation directe + `saveData(); render();` → sync tree shard existant, aucun SQL nouveau).
- UI : dans `programmesSectionHTML(op, interactive)`, un `<details>` en tête de l'onglet
  Programmes (au-dessus de `pg-depot-bar`), résumé « Montage / Posage », contenant :
  - un `<textarea>` (10 lignes) ;
  - un bouton « Enregistrer » → `op.posage = textarea.value; saveData(); render();`
    (+ toast de confirmation) ;
  - pré-rempli au premier ouvert avec le gabarit :
    `Montage : / Pression serrage (bar) : / Référencement : / Repère d'origine (zéro pièce) : / Remarques :`
- Hors-ligne : suit le comportement existant (tree sync, rien de nouveau).
- Version : +1 patch sur TOOL_VERSION, entrée NOUVEAUTES + CHANGELOG, harnais complet,
  deploy DEV seulement (PROD reste sur phrase de Benjamin).

## Données initiales (ce qu'on sait déjà — à saisir à la main après deploy)
- EMAG (tous) : CLAMPING PRESSURE 40 bar (en-tête programmes) ; zéro = « BUTEE PIECE » (EMAG 2)
  vs « SURFACE POT BOTTOM » (EMAG 1) → à confirmer avec Fred/Matis.
- PCI OP40 : mandrin 3 mors + mors formés + goupille flottante (dossier PCI voile/chapeau).

## Hors périmètre
- Pas de STEP dans l'outil (37 Mo/ref : impossible et inutile) — demande à Matis =
  section paramétrique à 6 cotes par ref (mail préparé :
  `Desktop\SeptFons-Visites\MAIL_MATIS_SECTION_BRUTS.md`).
- Pas d'intégration CIMCO (licence tiers « Groupe Dion », dialecte EMAG non compris,
  doublon des outils existants).
