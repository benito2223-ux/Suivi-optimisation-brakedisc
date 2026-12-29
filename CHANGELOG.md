# Changelog — Suivi_optimisation_SPK

Toutes les évolutions notables de l'outil, datées, avec le numéro de version affiché en bas de
page dans l'outil (`Suivi_optimisation_SPK vX.Y.Z`).

Format des versions : `MAJEUR.MINEUR.CORRECTIF` (voir explication du vocabulaire donné à part).

## [4.187.0] — 2026-12-29 · Lot Mobile Pro (M1–M6)

- **M1 — Barre de navigation mobile** : 5 onglets égaux (20 % chacun), suppression de l'espace fantôme à droite et de la bordure latérale héritée du desktop (`box-shadow: inset 0 3px 0 #fff`), libellé court « Usine » sur mobile.
- **M2/M3 — Premier écran Scénarios & fil d'Ariane mobile** : header tactile `>= 44×44 px`, suppression de la carte active redondante sur mobile, autres scénarios en ruban horizontal compact (`.tabs-rest`) pour afficher les KPIs et essais au-dessus de la ligne de flottaison, et fil d'Ariane tronqué proprement pour garder Ligne + Réf + OP visibles ensemble.
- **M4 — Modale Recherche tactile** : ajout d'un bouton `✕ Fermer` (`44×44 px`), masquage des indices clavier sur tactile, liste scrollable sans troncature.
- **M5/M6 — Reprise, Vue d'ensemble & Synthèse** : repositionnement du bouton flottant `← Retour` hors des titres, filtres de période alignés sur une bande scrollable, tuiles Vue d'ensemble en 1 colonne pleine largeur sans boîte vide « photo à fournir », et onglets Synthèse en contrôle segmenté 50 % / 50 %.

## [4.186.0] — 2026-12-29 · Audit complet P0 / P1 / P2 (sécurité, ergonomie atelier & assainissement coque)

### P0 — Sécurité, intégrité des données & bugs critiques
- **Mode Présentation Client hermétique** : masquage explicite (`data-commercial="1"`, `.spk-prix-wrap`) des prix unitaires dans Composition, des prix pièces détachées et de l'onglet **Prospective CPP** (avec bascule automatique sur `Synthèse comparative` à l'activation) ; libellé « Où est l'argent ? » remplacé par « Postes à plus fort enjeu ».
- **Confidentialité SPK (`dist/`)** : étape `5 ter` dans `outils/build-coque.mjs` qui neutralise `K_REF` et `kvfDe()` dans le livrable public `dist/bilan_economique.html` (le source local conserve la suite de tests).
- **Backup automatique dossier local complet** : `writeBackupToFolder()` réutilise `construirePayloadExport()` (toutes les clés partagées + pièces jointes / programmes CN inclus).
- **Vignettes photos cloud** : `loadPhotoThumbnails()` retire `.photo-missing` dès résolution et se relance automatiquement après `cloudDemarrage()` et `cloudConnexion()`.
- **Hygiène & satellites** : restauration de `<div class="spk-rail-foot">` et suppression du doublon titre rail, suppression de la fuite d'écouteurs `document.addEventListener("click")` dans `epurerFiche()`, suppression du doublon `charniereReelleParLogement()`, remplacement du `confirm()` natif du Simulateur CPP par `dialogueConfirmer()`, masquage de `.pg-sc-progs-vide` dans l'onglet `ESSAIS`, ajout de `checkup.html` au network-first de `service-worker.js` (`CACHE = "spk-suivi-shell-v11-audit"`), et retrait des deux `@font-face` 404 de `microscope/index.html`.

### P1 — UI, UX & ergonomie Desktop / Tablette / Mobile
- **Menu Outils 3 familles / 2 colonnes scrollable** (`Atelier & Mesures`, `Pilotage & Économie`, `Client & Partage`) : jamais coupé en bas d'écran (`Mode présentation client` et `Bilan client (PDF)` toujours visibles).
- **Mobile 5 onglets propres + parcours Matis** : indicateur actif en bordure supérieure, fil d'Ariane scrollable avec fondu, cartes scénarios secondaires en ruban horizontal sur `< 768 px` pour remonter KPIs et essais au-dessus de la ligne de flottaison, vrai **Mode gants** (icône tactile explicite + libellé `Gants` + état actif ambre + cibles `>= 48 px`).
- **Polissage visuel** : bordures éditables et bloc `Maturité des bruts` aéré dans les essais, mise en page & copywriting neutre sur **Boîte à Fernand**, suppression des boutons `Fermer` redondants dans `Reprise`, contrastes WCAG AA renforcés, et viewport mobile `>= 44 vh` dans **Benjamicro**.

### P2 — Assainissement coque & garde-fous
- **Consolidation des `MutationObserver`** dans `spk-shell.js` : fusion des observateurs redondants sur `#scenarioDetail` / `#tabsStrip` (coalescés via `requestAnimationFrame`) et fusion des observateurs accessibilité/tactile sur `document.body` (sans layout thrashing).
- **Porte harnais `audit 4.186.0`** ajoutée dans `build_harness.py` couvrant l'ensemble des invariants P0/P1/P2.

## [4.185.0] — 2026-12-09 · Programme par scénario : Programmes & versions dans la fiche scénario

La fiche scénario affiche un bloc **« Programmes & versions »** : les programmes cités par les
essais du scénario (agrégés automatiquement depuis les champs `programme` / gauche-droit des
essais — aucune saisie nouvelle, aucune donnée ajoutée), et pour chaque programme la liste des
essais qui le citent avec la **version « en machine » résolue à la date de l'essai**
(`pgVersionEnMachineADate`). Clic → lecteur intégré à la bonne version (câblage
`data-pg-ouvrir` existant, `attachProgrammesHandlers`). Décisions D1 (agrégation auto),
D2 (historique = chronologie versions × essais), D3 (référence seule, jamais de copie du
texte CN) selon `SPEC_PROGRAMME_PAR_SCENARIO.md`. Fonction pure `programmesDuScenario(sc, op)`
(EMAG 1 : Gauche/Droit distincts, même programme des deux côtés = une entrée ; nom libre hors
datalist conservé sans lien ; vide = une ligne à l'écran, rien à l'impression). 6 tests intégrés
`4.185` + 5 portes harnais P1–P5 (agrégation exécutée en vm sur le livré, résolution par date,
câblage lecteur, EMAG 1, pureté sans mutation).

## [4.184.2] — 2026-12-09 · Simulateur CPP : objectif 2027 vide par défaut + mise en PROD

La case « Objectif CPP (€/p) » du simulateur n'est plus préremplie avec l'ancien `cibleCPP` (qui incluait le perçage OP30 du classeur de septembre). Déployée sur **DEV** et **PROD** avec sauvegarde complète Supabase PROD et archive de retour arrière `4.174.4`.

## [4.184.1] — 2026-12-09 · Simulateur CPP : exclusion des OP de perçage

Les opérations de perçage (`OP30` sur toutes les lignes, `OP25` sur `HESSAPP`, ou toute OP libellée perçage/fraisurage/foret) sont désormais exclues du simulateur de prospective CPP et de son rapport PDF (conservées uniquement dans le suivi pour les temps de coupe), avec mention transparente dans le bandeau et le pied de page PDF.

## [4.184.0] — 2026-12-09 · Simulateur de prospective CPP (disque complet) + rapport PDF

Nouvelle fonctionnalité décidée par Benjamin le 09/12/2026 et livrée en **DEV uniquement** (`suivi-optimisation-projet.surge.sh`). Nouvel onglet **« Prospective CPP (disque complet) »** dans Synthèse :
- Mixeur de scénarios par OP (OP10 à OP40) + total disque complet.
- Bac à sable logements (« Et si… ? ») : édition à la volée du prix plaquette, du nombre d'arêtes et de la charnière sans jamais modifier les données production, + tri **« Où est l'argent ? »** par coût annuel.
- Prévisions 2027 : volume annuel simulé modifiable + objectif CPP avec jauge d'avancement + **option non obligatoire temps de coupe / cycle**.
- Sauvegarde de simulations nommées dans `simulationsCpp` (shard cloud dédié `k:simulationsCpp`, export/import fusion+remplacement, zéro mutation Prod) + génération en un clic d'un **rapport HTML imprimable PDF** propre (résumé exécutif, tableau par OP, leviers activés, sans mention de marque).

## [4.183.1] — 2026-12-08 · Vocabulaire métier : « réf. outil » remplace « porteur »

Décision Benjamin : le mot « porteur » ne disait rien aux équipes. Tous les affichages visibles de la Boîte à Fernand parlent désormais de **« réf. outil »** (l'article de l'outil complet chez le constructeur — ex. `Z 000 530 725`) : en-tête des fiches, placeholder de recherche, hint du panneau, confirmation d'attachement de plan, fenêtre Nouveautés. Champs internes (`refPorteur`, `porteurAlias`) inchangés — zéro migration, zéro donnée touchée.

## [4.183.0] — 2026-12-08 · La Boîte à Fernand — onglet nomenclatures & recherche bidirectionnelle

Nouvelle fonctionnalité (v1a frugale, GO conditionnel Timon), décidée par Benjamin le 08/12/2026 et livrée en **DEV uniquement** (`suivi-optimisation-projet.surge.sh`). Extension de l'existant : onglet du `#cataloguePanel` + palette Ctrl+K + tuiles Carte Atelier — **aucune nouvelle surface**.

### Ajouté — Nomenclature outil ↔ pièces détachées
- **Clé d'état `nomenclature` de premier niveau** (`articles[]`, `outils[]` avec `logements[]` et `composants[]`), **isolée du tableau `catalogue`** (plaquettes, intouché) : `id` immuable (`uid("art")/uid("nlo")/uid("nco")`) comme clé primaire, `refFournisseur`/`mabec`/`aliases[]` champs indexés, `articleId` comme clé étrangère ; `variante` (alternatives), `groupe` (sous-ensembles), `qte` obligatoire (défaut 1), `machine` identifiant libre.
- **Trois fonctions pures** (`nomenclatureRechercherArticle`, `nomenclatureRechercherOutil`, `nomenclatureIndexRecherche`) : MABEC → montages, ref fournisseur → article, outil/porteur → fiche complète, avec **forme compacte alphanumérique** (Z 000 546 266, Z000546 266 et Z000546266 matchent le même article) et recherche par libellé pour les pièces sans ref.
- **UI v1a** : onglet « Boîte à Fernand » dans le panneau Catalogue (vue outils par machine, logements repliés, recherche en tête, saisie MABEC avec datalist plaquettes, validation 1 clic `a_verifier → validee` avec `verifieLe` + `verifiePar`, attache manuelle de plan via la mécanique `§pj§` au porteur, états vides d'une ligne, couleurs sémantiques orange/vert) ; fusion dans `construireIndexRecherche()` (une entrée par ARTICLE et par OUTIL, type `nomenclature-article`/`nomenclature-outil`) ; bouton « 🧰 Nomenclature » sur les tuiles machine de la Carte quand la ligne porte une nomenclature (zéro donnée fictive).
- **Cloud & voyage des données** : `"nomenclature"` ajoutée à `SY_CLES_PARTAGEES` (13 clés, shard `k:nomenclature`), portée par `payloadSuivi`, `construirePayloadExport`, `loadAll`, `migrerArbre`, `syAppliquerEtat` et `appliquerImport` (fusion par id, l'entrant gagne sur conflit de contenu, le statut d'une entrée connue n'est jamais touché par un import).
- **Import JSON/CSV dédié dans l'onglet** : format = la structure §1 (le seed des ~8 outils validés par Benjamin) et colonnes fixes `machine, outil, refPorteur, logement, role, refFournisseur, mabec, qte, libelle` ; **tout `data:`/base64 est refusé** (les plans passent par « attacher un plan »), toute entrée importée naît `a_verifier`, ré-import idempotent par ids stables.

### Tests
- Suite intégrée étendue (formes compactes, bidirectionnalité avec fixture complète — article monté sur 2 outils + article sans ref trouvé par libellé —, statuts tracés, import JSON/CSV, isolement du `catalogue`, 13 clés) ; **6 portes harnais P1–P6** (catalogue intouché, shard cloud deux branches, match compact Ctrl+K, statut par défaut + traçabilité, bidirectionnalité pure, aucun base64) contre-regardées en série avec restauration vérifiée au md5.

## [4.182.0] — 2026-12-08 · Lot 5 — Navigation simplifiée, bilans cohérents & hors-ligne

Cinquième et dernier incrément de la refonte progressive sur `refonte-reprise-chantiers`, livré en **DEV uniquement** (`https://suivi-optimisation-projet.surge.sh/`, MD5 `bilan_economique.html` `30CDA36038E5…`, 12/12 fichiers HTTP 200 vérifiés, 6/6 sensibles en 404 ; **PROD intacte en `4.174.2`**).

### Ajouté / Modifié — Bilans techniques et économiques cohérents
- **`bilanTechniqueEtEconomique()`** : source de vérité unifiée qui sépare le volet **technique** (essais documentés, conformes, partiels, à compléter, à clarifier, tenue bornée, gain de temps de coupe pur en s/pièce, hors-course) du volet **économique** (en accompagnement via `coutsDetail` / `bilanAnnuel`).
- **`verdictHTML()`** : reconnaît désormais un résultat technique (gain de temps de coupe pur ou essais conformes documentés) **même sans prix renseigné** (« chiffrage économique optionnel ») et cesse de présenter le 5× comme preuve universelle obligatoire.
- **`bilanGlobalCoherentHTML()` / `syntheseHTML()` / `renderSynthese()`** : bandeau de synthèse technique et de déploiement par logement (partiels & complets, essais à compléter / à clarifier, indicateur hors-ligne) avec accès direct 1 clic vers `Reprise`, `Chantiers` et `Postes`.
- **Navigation & hors-ligne** : pont direct `Synthèse & bilans` (`#hiSyntheseBtn`) dans la vue `Reprise · Chantiers · Postes` avec indicateur hors-ligne ; `service-worker.js` passé à `CACHE = "spk-suivi-shell-v10-refonte"`.

### Tests
- **1185 tests intégrés | 0 échec (×2)** + **Lot 0** 21/21 + **Lot 1** 141/141 + **Checkup** 33/33 + **Lot 3** 33/33 + 35/35 + **Lot 4** 16/16 (`scripts/test_lot4_chantiers.js`) + **Lot 5** 11/11 (`scripts/test_lot5_navigation_bilans.js`) + **recette navigateur** (`tests/lots45_browser_check.py`) **8/8** (desktop 1440, tablette 820, mobile 390, hors-ligne : 0 erreur, 0 débordement).

## [4.181.0] — 2026-12-08 · Lot 4 — Chantiers, montages par logement & suggestions

Quatrième incrément de la refonte progressive sur `refonte-reprise-chantiers`, livré avec la `4.182.0` sur DEV.

### Ajouté — Regroupement, déploiement par logement & distinction historique / courant
- **Support sur les `projets` existants** (`normalizeProjet`, `definirDecisionIndustrielleChantier`) : aucune structure parallèle ; ajout optionnel rétro-compatible de `decisionIndustrielle` (statut explicite, date, auteur, note, réserves), `exigences` (avec origine) et `suggestionsIgnorees`.
- **Déploiement par logement & référence historique distincte** (`normalizeOp`, `cleLogementStable`, `resoudreMontagePoste`, `confirmerMontageLogement`, `figerReferenceHistorique`, `resoudreDeploiementChantier`) : permet de représenter un déploiement partiel par logement (ex. LKT640 : 1 logement déployé série, 1 en référence historique) sans dupliquer les essais ni effacer la comparaison historique. Un prix inférieur seul ne confirme jamais un montage.
- **Suggestions de rattachement = suggestions uniquement** (`suggererRattachementsChantier`, `rattacherScenarioAuChantier`, `ignorerSuggestionChantier`) : propose les scénarios voisins par MABEC, outil, nuance ou mot-clé avec avertissement explicite ; rattachement idempotent en 1 clic ou mise de côté.
- **Interface & voyage des données** : intégration dans `construireModeleHierarchie`, `hierarchieChantiersHTML`, `hierarchiePostesHTML`, `renderHierarchie` (masquage des contrôles d'édition en mode lecture seule), `fusionnerLignes`, `fusionnerProjetsTags`, et aller-retour complet `syDecouper` → `syAssembler`.

## [4.180.1] — 2026-12-07 · Correctifs terrain Matis

- Marposs : chaque action vise l'essai ET son extraction. Les anciens identifiants locaux `mj1` restent compatibles ; collage, CSV, dépôt, champs et vidage ne touchent plus l'essai voisin.
- Jour : prérempli depuis la première journée datée à l'import si vide, choix manuel conservé ; édition date/heure sans reconstruction pendant la saisie des segments.
- « Plus » et dépliage Marposs conservés par essai pendant les recalculs (état d'interface de session, sans synchro).
- Le CSV original de Matis (3 759 relevés, 2/3 décembre 2026, heures avec `/`, décimales françaises) est déjà lu correctement : aucune réécriture du parseur ni des mesures.
- Correctif équivalent appliqué séparément sur la base PROD 4.174.1 → 4.174.2. La refonte DEV n'est pas promue en PROD.

## [4.180.0] — 2026-12-03 · Lot 3 — Restitution écran et navigation (Reprise / Chantiers / Postes)

Vue hiérarchique dense et lisible `Reprise · Chantiers · Postes` (`#hierarchiePanel`, bouton `#repriseBtn` dans le rail et la barre mobile, raccourcis `Chantiers` et `Postes` dans `Outils`) branchée sur l'unique source de vérité `construireModeleHierarchie()`. Navigation directe vers chaque niveau (`ouvrirHierarchie`, `naviguerVersNiveauHierarchie`, fil d'Ariane cliquable, recherche transversale `Ctrl+K`) et ouverture directe de tout poste, scénario, essai ou onglet `Programmes CN` (`ouvrirPosteDirect`) sans passer par un chantier. Restitution du critère DV356 (« Ancien complété »), des incertitudes (« À compléter », « À clarifier » avec motif, « En cours »), des suites convenues et des filtres rapides (période, ligne, statut, texte). Rendu vérifié desktop (1400×850) et mobile (390×844) sans débordement horizontal ni erreur console. Harnais 1185 tests | 0 échec ×2 + Lot 3 écran 27/27 + mutations 2/2.

## [4.179.0] — 2026-12-03 · Lot 3 — Modèle et règles de hiérarchie

Définit et teste le modèle canonique `Reprise → Chantiers → Postes` en lecture pure (`construireModeleHierarchie`, `resoudrePosteParId`, `resoudreChantiersDuPoste`, `resoudrePostesDuChantier`, `verifierInvariantsHierarchie`). Identifiants stables déterministes (`identifiantPoste`, `identifiantScenario`, `identifiantEssai`, `identifiantChantier`, `identifiantRepriseItem` et parseurs inverses) invariants au renommage. Compatibilité complète avec les `projets` existants, les arbres sans projet (parcours atelier direct au poste), les anciens essais pré-Lot 1, les tags morts ou doublons et l'aller-retour export/synchro. Comptages strictement dédupliqués sans double comptage sur les postes et essais partagés entre chantiers, distinction observation / saisie / confirmation (critère DV356 des anciens essais complétés récemment).

## [4.178.0] — 2026-12-03 · Résultats de recherche

Les essais affichent un extrait du champ correspondant. Le chemin vers la fiche reste lisible sur écran étroit.

## [4.177.0] — 2026-12-03 · Mémoire et recherche technique

Ctrl+K retrouve outils, logements et essais par nuance, conditions de coupe et observations. Les résultats indiquent la ligne, la référence et l’OP. La mémoire permet d’ouvrir directement la fiche. Les conditions historiques proviennent de l’instantané de l’essai. L’index est reconstruit localement à chaque ouverture.

## [4.176.0] — 2026-12-02 · Lot 1 — Essais fidèles au terrain

Deuxième incrément de la branche `refonte-reprise-chantiers` (après le Lot 0 `4.175.0`). **Publié sur DEV uniquement le 03/12/2026 après contre-revue PASS ; PROD inchangée, rien poussé, aucune écriture Supabase.**

### Ajouté — Trois dimensions indépendantes sur un essai
- **Modèle** (`SITUATIONS_ESSAI`, `RESULTATS_ESSAI`, `CONCLUSIONS_ESSAI`, `MOTIFS_ARRET_GROUPES`) : un essai porte `situation` (`en_cours` | `termine` | `interrompu`), `resultats` (`a_completer` | `complets`), `conclusionTech` + `reserves` et — seulement s'il est interrompu — `motifInterruption`, `detailInterruption`, `dateInterruption`. Les motifs sont rangés en deux familles : techniques (casse, hors tolérance, usure prématurée, casse insert) et externes (brut, machine, planning, autre outillage, autre).
- **Lecture sans réécriture** (`essaiEtatResolve`) : un essai antérieur à cette version ne porte aucun de ces champs ; son état se déduit de l'ancien format (une clôture = interrompu, une date de fin = terminé). Sa clôture, ses textes et sa date de fin restent intacts au chargement, à l'import, à la fusion et à la synchro (`normalizeEssaiEtat` dans `normalizeScenario` : un champ absent reste absent, une valeur inconnue est conservée).
- **Panneau d'état** (`renderCloturePanel`, qui remplace la clôture « arrêt anticipé avec motif obligatoire » de la v4.25) : trois blocs — *1 · Situation physique* (En cours / Terminé / Interrompu), *2 · Disponibilité des résultats* (à compléter / complets, avec une suggestion visible et modifiable quand on termine), *3 · Conclusion technique et réserves* (conclusion, réserves, date de fin). « Terminé » est une fin normale : aucun motif n'est demandé ni enregistré ; le motif ne se déplie que pour « Interrompu », rien n'est pré-coché, la validation est bloquée tant qu'il manque, et le statut qui sera affiché est montré avant d'enregistrer.
- **La cible n'est jamais réécrite** : l'ancienne case « aligner la charnière du scénario sur le réel » est retirée. Terminer ou interrompre un essai ne modifie ni la charnière du scénario, ni celle des conditions d'essai, ni les prélèvements ; un essai reste rouvrable (« En cours ») à tout moment.

### Ajouté — Trois repères de pièces, tenue bornée
- **`essaiReperesLogement`** : `dernierePieceMesuree`, `dernierePieceConforme` (arrêtée à la première sortie de seuil : une cote retombée dans la tolérance ne « répare » pas la tenue) et `premierePieceHorsSeuil` — par logement, et globalement pour l'essai. `lastPiece` / `lastPieceLog` restent des alias de `dernierePieceMesuree`.
- **`essaiTenueTexte`** : la tenue est une borne inférieure — « Tenue conforme sur au moins N pièces » ; en cas de sortie de seuil : « Conforme jusqu'à N pièces · Hors seuil dès la pièce H · mesuré jusqu'à M pièces ». Avec plusieurs logements suivis, la tenue se dit par logement (`logementProgress[].tenueTexte`).

### Modifié — Statut calculé, hors course, borne de vie
- **Sept statuts** (`essaiStats` → `ok` | `bad` | `pending` | `arrete` | `a_completer` | `partiel` | `termine`, libellés dans `ESSAI_STATUTS_LIBELLES`) : terminé avec résultats à compléter → `a_completer` ; terminé, résultats complets, conclusion « tenue partielle » → `partiel` ; terminé sans conclusion d'échec ni cible tenue → `termine` (ni validé, ni en échec, ni en cours). `scenarioStats` les compte à part (`termineCount`), jamais dans le protocole 5×.
- **`scenarioEchec`** : le scénario ne passe hors course que sur preuve technique (`essaiFinTechnique` : casse, usure prématurée, hors tolérance, ou sortie de tolérance mesurée) — jamais sur une fin normale, un essai en attente de résultats, une interruption externe (brut, machine, planning, autre outillage) ou un ancien arrêt « autre » sans mesure. Une campagne terminée sans un seul essai conforme reste hors course ; un essai en attente de résultats l'en empêche.
- **`charniereReelle`** : la borne inférieure ne se lève que sur la même preuve technique ; une fin normale ou un arrêt externe laisse la vie observée en « au moins N pièces ».

### Ajouté — Anciens essais : signalés, clarifiés sans perte
- **`essaiAnalyserAmbiguite`** : un essai ancien ou mal fermé reste entièrement lisible et porte « ⚠ À clarifier » avec sa raison (ancien arrêt « autre » ou pour cause externe, motif non reconnu, « hors tolérance » sans mesure, fin renseignée sur des mesures partielles, cible atteinte avec une sortie de tolérance sans conclusion…). La casse, l'usure prématurée et la casse insert parlent d'elles-mêmes.
- **`clarifierEssaiLegacy`** : l'état d'origine (clôture, date de fin, observations, conclusion) est archivé une seule fois dans `essai.origineLegacy`, la clôture n'est jamais supprimée, et la clarification est tracée dans `essai.clarification` (`faitLe`, `par`, `note`). Une seconde clarification ne réécrit jamais l'archive.

### Modifié — Affichage, mémoire, voyage des champs
- **Fiche d'essai** (`essaiCardHTML`, `essaiEtatBlocHTML`, `essaiEtatBouton`) : badges des trois dimensions, repères bornés, réserves, « ⚠ À clarifier » motivé sur la tuile et le corps ; le bouton dit ce que l'essai est (« ✓ Terminer… », « ✓ Terminé · conforme / à compléter / tenue partielle », « ⏹ Interrompu », « ⚠ À clarifier » ; classe `.essai-cloture` conservée). Un essai neuf naît « en cours », sans résultat ni conclusion.
- **Une seule source d'affichage** (`essaiBadgeClasse`, `essaiBadgeTexte`, `essaiStatutTexte`, `essaiEtatBadges`, `essaiReperesTexte`) pour la fiche, le rapport d'essai (`essaiRapportHTML` : bloc « État de l'essai »), le rapport de validation (`rapportValidationHTML`), la comparaison (`rendreComparaison`), la frise et le tableau des essais (`planChronologieEssais`, `planChronologieHTML`), le dossier de visite (`dossierVisite`), l'A4 Mission (`missionA4HTML`), `essaisRecents` et l'atelier (`atelierHTML`). Un essai terminé ou interrompu n'est plus écrit « En cours » et quitte le bandeau de reprise (`dernierEssaiEnCours`).
- **Mémoire des essais** (`memoireEssais`, `memoireCorpsHTML`, `memoireCSV`) : les trois dimensions, la tenue bornée, l'ambiguïté, l'origine conservée et la clarification sont portées à l'écran et dans le CSV (10 colonnes nouvelles) ; un texte conservé dans l'archive d'origine n'est plus signalé comme perdu (`memoireTextesRetrouves`).
- **Voyage des champs** (`fusionnerLignes`, `syDecouper` → `syFusion` → `syAssembler`) : l'essai reçu le plus récent arrive entier (jamais deux moitiés recousues) ; deux postes se cumulent champ par champ sans conflit ; `origineLegacy` et `clarification` voyagent.
- **Mode Atelier** (`appliquerFondLigne`) : l'état d'un essai (terminé, à clarifier, les trois repères) et le panneau restent lisibles au poste.

### Tests
- **1162 tests intégrés | 0 échec (×2)** (+60 tests `4.176.0 [Lot 1]` : modèle, sept statuts, repères, matrice hors course, ambiguïté, clarification, retour « En cours », dates d'interruption, voyage des champs, affichage), `VERDICT : tout est vert` + **141/141** tests de bout en bout (`scripts/test_lot1_essais.js`) + **21/21** Lot 0 + **33/33** checkup. `node --check` OK sur les scripts et le `dist/` reconstruit.

## [4.175.0] — 2026-12-02 · Lot 0 — Base, export/restauration complets & isolement DEV

Branche dédiée `refonte-reprise-chantiers` (depuis `programmes-4.174.0` @ `58c0c93`). **Build `dist/` prêt pour DEV, non déployé (DEV ni PROD), migration SQL recommandée non appliquée.**

### Ajouté / Corrigé — Export & restauration complets
- **`construirePayloadExport()` / `exportData()`** : export JSON complet incluant l'arbre (`lignes`), les **12 clés `SY_CLES_PARTAGEES`** (`projets`, `responsables`, `backlog`, `specsUsine`, `livraisons`, `catalogue`, `plan`, `conso2025`, `consoReelle`, `planSource`, `consoSemaines`, `planReglages`), `synchroNote`, `derniereVisite`, les pièces jointes inlinées et les textes complets des programmes CN (`pjInlinerArbre`).
- **`migrerArbre()` / `preparerImportDepuis()` / `appliquerImport()`** : restauration complète en mode « Remplacer » (correction de l'oubli de `plan`) et « Fusionner » (`op.programmes`, `economie` sans écraser le local, `specsUsine`, `derniereVisite`, `synchroNote`).
- **`pjPersisterContenusArbre()`** : persistance attendue dans IndexedDB (`spk_pj`) des textes de programmes CN et pièces jointes volumineuses après import, garantissant la consultation après redémarrage à froid.
- **`loadAll()`** : correction de la restauration des `livraisons` au rechargement à froid (et suppression d'une ligne dupliquée sur `plan`).

### Sécurisé — Isolement DEV (`suivi-optimisation-projet.surge.sh` & `localhost`)
- **Bucket Storage `photos` (`bilan_economique.html`)** : `cloudPhotoNormaliserChemin()` valide chaque segment (rejet `..`, `%2e%2e`, `%252e%252e`, `%2f`, `\`, `?`, `#`, `/` initial/final, `//`) et encode proprement l'URL ; `cloudPhotoCheminUpload()` préfixe hors `prod` par `SY_ESPACE + "/"` sans double préfixe ; `cloudPhotoLectureAutorisee()` et `cloudPhotoSuppressionAutorisee()` interdisent strictement côté client toute requête `GET` (`cloudPhotoBlob`) et `DELETE` (`cloudPhotoSupprimer`) hors préfixe `SY_ESPACE + "/"` en DEV (0 requête réseau sur une photo PROD). **Portée :** ces garde-fous reposent aujourd'hui **uniquement côté client** et **ne constituent pas une séparation des droits côté serveur** (PROD et DEV partageant le même projet Supabase et le même rôle authentifié).
- ***Outils › Checkup* (`bilan_economique.html`)** : ajout de `checkupLectureAutorisee(espace)` ; hors PROD (`SY_ESPACE !== "prod"`), `checkupCharger()` coupe avant toute session ou requête réseau (0 `GET /rest/v1/checkup_journal`), affiche un message pédagogique (`espace-dev`) expliquant le partage de `checkup_journal` avec la PROD tant qu'une migration serveur n'est pas appliquée, et désactive le bouton `↻ Actualiser`.
- **Contrôle de prise de poste (`checkup.html` build `2026-12-02.1`, `checkup-version.json`)** : détection explicite `detecterEspaceCheckup()` (`prod` / `dev` / `local`), lecture `sync_pull` sur `p_espace: "dev"` hors PROD (sans lecture `checkup_reference` PROD), blocage strict côté client de tout `POST` vers `checkup_journal` hors PROD, et **retour visuel explicite en DEV/local** (`bandeauModeDevHTML()` sur tous les écrans, avertissement dans `feuilleEcart()`, mention en fin d'OP et libellés `Non envoyé (DEV)` / `non enregistré sur le serveur` dans `ecranJournal()`, sans badge trompeur `En file`).
- **Migration SQL recommandée (non appliquée)** : `supabase_migrations/2026-12-02_lot0_isolement_dev_recommande.sql` documentant le renforcement serveur optionnel (`checkup_journal.espace` et note Storage RLS).

### Tests
- **1102 tests intégrés | 0 échec (×2)** + **33/33** tests `checkup` + **21/21** tests end-to-end Lot 0 (`scripts/test_lot0_restauration.js` : remplacement + redémarrage à froid + fusion complète + fuseaux horaires `synchroNote` + isolement strict DEV bucket `photos` + fermeture *Outils › Checkup* hors PROD), `VERDICT : tout est vert`.

## [4.174.1] — 2026-12-01 · Correctifs Onglet « Programmes » & synchro (revue GLM 5.4) · SeptFons-Dev

Passe de correctifs sur `programmes-4.174.0` suite à la revue du commit `d13e2fc`. **Non déployé (DEV ni PROD), migration SQL non appliquée.**

### Corrigé — Données & synchro (bloquants prod)
- **Fusion par union `programmeIds` et `scenarioIds`** (`syFusion`, `syFusionIdsTexte`) : deux ajouts parallèles sur une même OP se cumulent sans conflit ni orphelin, tout en respectant une suppression d'un côté + ajout de l'autre.
- **Protection des types de shards inconnus** (`SY_KINDS_CONNUS`, `syKindDe`, `syCalculer`, `syAppliquerRecus`) : un poste ne marque jamais `"suppr"` un shard d'un `kind` qu'il ne produit pas lui-même.
- **Historique machine préservé au retrait direct** (`pgDefinirStatut`, `pgClorePeriodesVersion`) : retirer directement le statut `en_machine` conserve `enMachineDepuis` et écrit `enMachineJusqua = d` au lieu de tout effacer.
- **Multi-périodes « en machine » par version** (`periodesMachine`, `pgPeriodesDe`, `pgVersionEnMachineADate`) : une version remise en machine conserve toutes ses périodes antérieures pour la résolution des essais par date.
- **Bouton 🗑 conservé avec confirmation renforcée + garde synchro** (tranché par Benjamin le 01/12) : message explicite « toutes les versions et notes disparaissent sur tous les appareils » ; les suppressions confirmées (`pgMarquerSuppressionConfirmee`, `syEtat.supprConfirmees`) ne déclenchent plus la garde `syGardeEnvoi` qui annulait les autres saisies en attente, et `syPousser` envoie les suppressions par lots de `SY_MAX_SUPPR` (5).
- **Réparation post-fusion d'une fiche programme** (`syFusion` → `normalizeProgramme`) : garantit après fusion champ par champ au plus une version `en_machine` et la cohérence statut/dates/périodes.
- **Renumérotation des versions concurrentes** (`normalizeProgramme`) : deux dépôts parallèles portant tous deux `v2` sont renumérotés de façon déterministe (`1, 2, 3…`).

### Corrigé — Mineurs, UI, SQL & tests
- **Stockage local strict au dépôt** (`pgStockerContenu`, `pgDeposerVersion`) : refus du dépôt si l'écriture/relecture locale IndexedDB échoue (aucune version orpheline).
- **Refus binaire par signatures & MIME** (`pgDetecterSignatureBinaire`, `PG_MIME_BINAIRES`, `pgEstTexteValide`) : rejet des signatures `%PDF-`, `PK` (ZIP/Office), PNG, JPEG, GIF, ELF, GZIP, RAR, 7z et types MIME binaires même renommés `.nc`.
- **Essai sans date** (`essaiCardHTML`) : libellé distinct (`en machine aujourd'hui — date d'essai non renseignée`) vs essai daté (`en machine au …`).
- **Date locale** (`pgDateJour`) : calcul en heure locale (équipe de nuit 00h–01h), plus en UTC.
- **Mode Atelier lecteur** (`modeAtelier`) : `html[data-mode="atelier"] .pg-ln-num{ min-height:0 !important; }`.
- **Barre 4 onglets sur 360 px** (`spk-app.css`) : défilement horizontal discret (`overflow-x: auto`), `flex: 1 0 auto`, `white-space: nowrap`, typographie compacte.
- **Confirmation avant suppression d'une note** (`attachProgrammesHandlers`).
- **Vérification d'empreinte à l'import** (`normalizeProgrammeVersion`) : recalcule et corrige `sha` et `contenuRef` si l'empreinte déclarée diverge du contenu importé.
- **Migration SQL** (`supabase_migrations/2026-12-01_programmes_cn_shards.sql`) : vérifie `new.body -> 'versions' is null` (évite le piège `NULL <> 'array'`) + `revoke all on function public.sync_valider_shard_programme() from public, anon, authenticated`.
- **Fixture versionnée** (`tests/fixtures/L140_1.SPF`) + contrôle strict dans `build_harness.py` ; test PDF réel par signature dans `runTests()`.

### Tests
- **1096 tests | 0 échec (×2)** (+12 tests couvrant les défauts 1 à 17), `VERDICT : tout est vert`.

## [4.174.0] — 2026-12-01 · Onglet « Programmes » par OP (dépôt, versions, lecteur, notes, lien essais) · SeptFons-Dev

Brief validé par Benjamin le 01/12/2026 (la 4.173.0 ayant été revertée, le numéro n'est pas réutilisé). **Non déployé (DEV ni PROD).**

### Ajouté
- **4ᵉ onglet « Programmes » sur la fiche** (`spk-shell.js`, `spk-app.css`, `bilan_economique.html`) : Essais · Composition · Suivi · Programmes.
- **Dépôt & validation texte** (`pgEstTexteValide`, `pgDeposerVersion`) : sélecteur de fichiers `.spf`, `.mpf`, `.nc`, `.txt` (tout texte, décodage UTF-8 avec repli Windows-1252) ; refus explicite des fichiers binaires. Commentaire général éditable par programme.
- **Pile de versions jamais écrasées & statut machine** (`pgDefinirStatut`, `PG_STATUTS`) : chaque version porte contenu, date d'ajout, source libre (« reçu Matis », « pupitre »…), commentaire et statut (`Reçu → Analysé → Corrections envoyées → En machine`). Une seule version « en machine » à la fois (l'ancienne conserve son intervalle `enMachineDepuis` / `enMachineJusqua` pour l'historique).
- **Lecteur CN intégré & notes par ligne** (`pgRendreLecteurDOM`, `pgRechercherLignes`, `pgAjouterNote`, `pgModifierNote`, `pgSupprimerNote`, `pgSauterALigne`) : affichage monospace numéroté, recherche occurrence par occurrence avec surlignage, notes ancrées à un n° de ligne cliquables pour sauter et surligner la ligne. Compatible Mode Atelier (cibles ≥ 56 px, police agrandie) et thème sombre.
- **Lien aux essais** (`pgTrouverParNom`, `pgVersionEnMachineADate`) : autocomplétion `<datalist>` sur `programme`, `programmeGauche` et `programmeDroit` ; affichage en lecture seule de la version « en machine » à la date de l'essai (clic → lecteur intégré). Sans correspondance, les champs restent en texte libre.
- **Stockage & synchro v2** : fiches programmes découpées en shards `pg:<opId>:<progId>` (`kind: "pg"`) dans `syDecouper` / `syAssembler` ; contenu texte adressé par empreinte `§pj§<sha>` (IndexedDB hors-ligne + `sync_blobs` dédupliqué par SHA, inliné à l'export JSON).
- **Documentation & migration** : entité `Programme` ajoutée à `CONSTITUTION_SUIVI_v1.md` §2 ; migration additive `supabase_migrations/2026-12-01_programmes_cn_shards.sql` (index `(espace, kind)` + validation des shards `pg`).

### Tests
- Suite de bout en bout ajoutée dans `runTests()` (fixture réelle `L140_1.SPF` de `Programmes/EMAG1 - 304x28/`) : dépôt + rejet binaire + pile de versions + unicité « en machine », recherche occurrence par occurrence, notes par ligne + édition/suppression, lien essai→version « en machine » (avant/pendant/après), synchro shard `pg` + déduplication SHA `sync_blobs`.

## [4.172.1] — 2026-11-30 · Correctif : temps de coupe OP40 EMAG 1 (DV304 / DV356) disparus

**Cause** : la 4.172.0 (`parseNombre`, `bornesChamp`) a classé `tempsCoupe` en « > 0 ». Les OP40 EMAG 1 portent `T548 = 0 s` (outil absent des programmes) : ce 0 était rejeté, `cycleDetailStatus` voyait 4/5 logements, l'OP devenait « incomplète » et tuile, barres et totaux de coupe pure disparaissaient. **Correctif** : `tempsCoupe` ≥ 0 (`bornesChamp` et `cycleDetailStatus`). Données cloud (prod/dev) vérifiées intactes : 5/5 temps présents. +1 test.

## [4.172.0] — 2026-11-29 · Passe 1 fiabilité des chiffres + Habillage Apple-like / Bilan OP plié / Tuiles logements 4.163 · SeptFons-Dev

Suite à l'audit de la 4.169.0 (constats vérifiés dans le code). **DEV uniquement — PROD non touchée (4.163.1).**

### Fiabilité des chiffres (`bilan_economique.html`)
- **Parseur numérique unique (`parseNombre`, `bornesChamp`, `lireChampNumerique`)** : toutes les saisies numériques (prix, arêtes, charnière, durées, cycles, cadences, volumes, prélèvements, limites, options, atelier, plan) passent par un seul helper acceptant virgule (`48,5`) et point (`48.5`) sans jamais perdre la virgule, et refusant les valeurs non numériques, non finies ou scientifiques (`1e100`). Les champs décimaux passent en `type="text" inputmode="decimal" data-num="1"` pour éviter que `<input type="number">` ne supprime silencieusement la virgule selon la locale.
- **Validation métier à l'enregistrement et à l'évaluation** : battement et VE (amplitudes) ≥ 0 obligatoires (`-0.01`/`-0.02` refusés ou marqués `Invalide`, jamais `OK`) ; les critères déclarés « défaut signé » (`miniActif`) conservent leur logique min/max. Bornes générales : prix ≥ 0, durées > 0, production > 0, arêtes > 0, pièces/arête > 0.
- **Total partiel explicite (`scenarioCoutInfo`, `coutsDetail.partiel`)** : si un logement manque de prix ou de charnière, la tuile total affiche explicitement `partiel` et le scénario est exclu du classement `meilleurCoutScenario()` (« moins cher »).
- **Signe « Gain annuel » uniformisé** : une économie s'affiche toujours `Gain annuel +… €` (vert), un surcoût `Perte annuelle −… €` (rouge), y compris sur la sous-ligne « mesuré », le détail dépliable, la synthèse comparative, les tuiles scénarios et le rapport.
- **Mention « coupe pure »** ajoutée à chaque cadence dérivée (`pièces/h (coupe pure)`) ainsi qu'au `Total ligne (coupe pure)`.

### Habillage (`spk-app.css`, `bilan_economique.html`)
- **Effets Apple-like généralisés** (repris de `scratch_design_apple_themes.html`) : verre dépoli, ombres douces, élévation au survol et transitions courtes appliqués à toutes les tuiles/cartes (scénarios, logements, outils, essais, tuiles de pied, Bilan de l'OP) en thèmes clair et sombre, sans casser le Mode Atelier ni `prefers-reduced-motion`.
- **« Bilan de l'OP » plié par défaut** (`<details class="hero hero-collapsible">`, `bilanOpOuvert = false`) partout où il est rendu, toujours dépliable avec résumé sur une ligne.
- **Tuiles logements = rendu PROD 4.163** : mise en forme (coins 10 px, filets verticaux, coût bleu 24 px, valeurs secondaires légèrement grises `var(--ink-soft)` en 17 px) explicitement préservée.

### Tests
- +13 tests unitaires (`4.172 …`) couvrant `parseNombre`, bornes métier, battement/VE négatifs, défaut signé, total partiel + exclusion « moins cher », calculs témoins (`0,0750` vs `0,0725 €/pièce`, `8 700 €`, `+300 €`, `20,0 s` → `180 pièces/h`), et « Bilan de l'OP » replié par défaut.
- La porte externe `checkup atelier` lance désormais son script par chemin absolu depuis le dépôt (`process.execPath` + `__REPO__`) : le harnais généré dans `%TEMP%` ne dépend plus du répertoire courant ni de la résolution de `node`.

### Benjamicro 2.6.0 (`microscope/`)
- **Débrandage complet de la PWA autonome** : nom `Benjamicro`, éditeur « Développement Benjamin Rouquette », suppression de toutes les occurrences SPK/CeramTec, y compris les noms de variables CSS et le filigrane.
- **Installation PWA complète** : manifeste, service worker hors ligne et icônes 192/512 dérivées du logo rétro. Le build publie désormais le paquet autonome sous `/microscope/` ; installation finale à faire depuis l'URL HTTPS DEV, pas depuis localhost.

## [4.172.0] — 2026-11-29 · MISE EN PRODUCTION de la ligne 4.163.2 → 4.171.2 · SeptFons-Dev

Ordre explicite de Benjamin : passer la version DEV en PROD sous le numéro 4.172.0. Aucun changement de code par rapport à la 4.171.2 (numéro seul). Contenu : onglets + bandeau (4.163.2), boutons Variante/Dupliquer/Supprimer et Bilan de l'OP (4.163.3), alignement typographique (4.163.4), Outils › Microscope (4.166-4.170 : plein écran, liaison aux essais, courbe d'usure VB, menu Export, traces cloud ≤ 100 Ko), import « Remplacer tout » (4.168.3), tiroir Photos du logement (4.171.0), bandeau scénario compact (4.171.1-2).
**Retour arrière** : la PROD d'avant (4.163.1) est sauvegardée octet pour octet dans `C:/Users/Admin/SeptFons_Backups_local/prod_4.163.1_2026-11-29` (16 fichiers + MD5.txt) et étiquetée `prod-4.163.1` dans git (code). Les données écrites par la 4.172 (champs `photos` des logements) sont ignorées sans dommage par la 4.163.1.

## [4.171.2] — 2026-11-29 · Bandeau du scénario en mode Atelier · SeptFons-Dev

Cause de « toujours beaucoup trop gros » (constatée dans le Chrome de Benjamin, mode Atelier mémorisé) : la règle générale du mode Atelier impose `min-height:56px !important` à tous les boutons, et écrasait la 4.171.1 (30 px, vue en mode Bureau seulement). **Non déployé.**

### Modifié (`spk-app.css`)
- En mode Atelier, Variante / Dupliquer / Supprimer et le sélecteur de statut du scénario sont plafonnés à 36 px (sélecteur à ID, `!important`). Mode Bureau inchangé (30 px).

## [4.171.1] — 2026-11-29 · Bandeau du scénario : boutons uniformisés · SeptFons-Dev

Demande Benjamin : les tuiles Variante / Dupliquer / Supprimer étaient beaucoup trop grosses et sans lien graphique avec le chemin Ligne › Disque › OP › Scénario. **Non déployé.**

### Modifié (`spk-app.css`, section A)
- Pastilles de 30 px (au lieu de 40 px), bordure fine neutre, texte discret ; survol bleuté + léger soulèvement + ombre douce, exactement comme le chemin ; Supprimer vire au rouge au survol ; appui = léger rétrécissement ; anneau de focus clavier. Le mouvement est coupé par `prefers-reduced-motion` (règle existante).

## [4.171.0] — 2026-11-29 · Tiroir « Photos du logement » + microscope depuis un logement ou un scénario · SeptFons-Dev

Demande Benjamin : exporter directement une image du microscope à l'endroit où on l'a ouvert (logement, scénario), avec un tiroir indépendant des essais. **Non déployé.**

### Ajouté
- **Tiroir « 📷 Photos du logement »** au bas de chaque fiche logement (`photosLogementHTML`) : vignettes, légende, pièces produites (photos microscope), suppression, agrandissement, ajout de fichiers, courbe d'usure VB selon les pièces. Les photos vivent dans `l.photos` (donc dans le scénario : cloud, export, sauvegardes), stockées comme celles d'un essai (`stockerPhotoDans`, partagé avec `stockerPhotoEssai`).
- **Bouton 🔬 Microscope** sur le logement et sur la barre du scénario : l'image part dans le tiroir du logement (choisi dans la liste côté scénario). `mcCtx` accepte `{scId, logementId}` en plus de `{scId, essaiId}`.
- **Microscope v2.5.0** (fichier autonome inchangé dans son usage) : l'hôte peut demander un logement (`logementRequis`, `logementId`) ; la carte devient « Enregistrer dans le logement », sans l'option « aucun ». Sans hôte, rien ne change.

### Garde-fous
- Variante / déclinaison de scénario : `photos: []` sur les logements copiés (un fichier, un seul propriétaire). Fusion de doublons de logements : les photos des deux sont conservées.
- Non couvert : la fusion classeur Matis (`fusionAppaireLogements`) et la duplication simple d'un scénario partagent les références de photos comme elles le faisaient déjà pour les essais ; supprimer un logement laisse les fichiers dans le bucket (l'annulation doit pouvoir les restaurer).
- Tests : +8 (`tiroir logement`, `variante`, `doublons de logements`).

## [4.170.0] — 2026-11-29 · Microscope : traces cloud plafonnées à 100 Ko · SeptFons-Dev

Demande Benjamin : traces synchronisées entre Matis et lui, images très légères pour ne jamais saturer le stockage, original de bonne qualité resté sur le PC. **Non déployé.**

### Ajouté
- **Budget de poids** (`compresserSousBudget`, `budgetDecision`, `BUDGET_PALIERS`, `CLOUD_BUDGET_MICRO_KO = 100`) : une image du microscope envoyée dans un essai en mode cloud est compressée par paliers (1280→1024→800 px, qualité 75→45 %) jusqu'à passer sous 100 Ko ; si aucun palier n'y arrive, le plus léger est gardé. Mesuré dans le navigateur : image réaliste 2048×1536 de 706 Ko → **91 Ko** (1280×960) ; pire cas (bruit, 2,3 Mo) → **99 Ko** (800×600).
- 5 tests (`budget photo : …`). Les photos hors microscope et le mode « dossier local » gardent leur compression d'avant (1280 px / 75 % cloud ; 1600 px / 82 % dossier).

### Inchangé (déjà en place, vérifié dans le code)
- Synchronisation Matis / Benjamin : la photo va dans le bucket cloud privé (`es.id/…`) et sa fiche (légende, mesures VB, pièces produites, calibration) dans l'essai, qui se synchronise comme le reste. Les mesures sont des chiffres : elles ne dépendent pas de la finesse de l'image.
- L'original de bonne qualité : bouton Export du microscope (PNG/JPEG/WebP, taille et bandeau au choix), enregistré sur l'ordinateur.

## [4.169.0] — 2026-11-29 · Microscope v2.4.0 : menu Export, critère d'usure repliable · SeptFons-Dev

Demande Benjamin (29/11). **DEV seulement.** Fusionné sur le microscope 2.3.2 de la ligne (liaison aux essais, courbe d'usure, étiquettes conservées).

### Ajouté
- **Menu Export** (bouton « 💾 Export ▾ » en haut, remplace la carte Export) : format PNG / JPEG / WebP, taille (originale, 75 %, 50 %, 25 %, largeur 1600 ou 1024 px), qualité (JPEG/WebP), **bandeau oui/non**. Dimensions et poids estimés en direct (encodage réel). Réglages mémorisés (`mp_export`). « Copier le tableau » y est rangé.
- **Critère d'usure repliable** (replié par défaut, seuil affiché sur la ligne).

### Notes
- Source : `microscope/index.html` (2.4.0), bloc embarqué régénéré par `outils/inclure_microscope.py`. L'envoi vers l'essai (`canvasAnnote`) est inchangé.
- Le bandeau n'est retiré que de l'export fichier ; la photo envoyée à l'essai garde son comportement.

## [4.168.3] — 2026-11-29 · Import « Remplacer tout » : la synchro ne le défait plus · Claude Code

Signalé par Benjamin : sur le DEV, après import du JSON de la PROD, les temps de coupe de PCI 4 268 apparaissent puis disparaissent presque aussitôt.

- **Cause** : `syGardeEnvoi` (v4.145, incident du 09/11) refuse un envoi de plus de 5 suppressions. « Remplacer tout » supprime du cloud tout ce que le fichier n'a pas ; la garde refusait l'envoi ENTIER puis re-tirait le cloud (`syEtat.curseur = 0`), c'est-à-dire qu'elle défaisait l'import confirmé. Message dans Options › cloud : « protection : N suppressions d'un coup — non envoyé, restauré depuis le cloud ». Reproduit dans le navigateur avec un faux serveur cloud (état réel du DEV).
- **Correctif** (`syPousser`, `appliquerImport`) : un import « Remplacer tout » note l'heure (`syMem.importLe`). Si la garde se déclenche dans les 10 minutes, l'outil DEMANDE « Supprimer N éléments du cloud ? ». Oui : les suppressions partent **par paquets de 5** (limite du serveur `sync_push`, inchangée) ; non : comportement d'avant (rien d'envoyé, cloud rechargé). Hors import, la garde est strictement inchangée ; le seuil de 5 aussi, côté client et serveur.
- **Données** : les 4 scénarios de base de PCI 4 268 (OP10/20/30/40) du cloud DEV ont été recopiés depuis la PROD (rev +1, 6/5/4/4 temps de coupe) ; anciennes versions dans `sync_historique`.
- Tests : +2 (la garde rend `nbSup` / `nbVides` ; l'import note l'heure et `syPousser` confirme puis envoie par paquets) ; porte 4.145 du harnais adaptée (`let garde`). **1040 tests | 0 échec ×2.** Comportement vérifié sur faux serveur : oui → 116 suppressions envoyées par paquets de 5, temps conservés, cloud à jour ; non → comme avant.

## [4.168.2] — 2026-11-28 · Microscope : correctifs avant mise en prod · Claude Code

Suite à une revue de la 4.168.1 sur le DEV (6 points confirmés dans le code et corrigés).

- **Plein écran** : `#microscopePanel > .mc-fs-out { width:auto }` — la règle `.panel-large > *` lui imposait 1280 px et masquait la barre d'outils.
- **Bandeau** : `header button.tert:hover` en blanc translucide (était blanc sur bleu très clair).
- **Curseurs** : `min-width:0`, étiquette 100 px, valeur 46 px — valeurs plus rognées.
- **Calibration** : le trait tracé reste affiché (`pendingCal`) pendant la saisie de la longueur en mm.
- **Annuler** : `Ctrl+Z` restaure une annotation effacée (pile `pileSuppr`) tant que rien n'a été ajouté depuis.
- **Barre d'outils embarquée** : liste déroulante 170 px (libellé « VB — usure en dépouille » complet).
- Non traités : échelle du cartouche PNG après changement de résolution (à vérifier), outils inertes en direct, écran étroit, pastille blanche.

## [4.168.1] — 2026-11-28 · Microscope : étiquettes des mesures décalées du point de départ · Claude Code

Demande Benjamin : le texte des usures et autres mesures doit être un peu décalé du point de départ.

- **Avant** : l'étiquette (« VB1 = 320 µm ») était centrée sur le milieu du trait, juste au-dessus : sur un trait court ou vertical, elle le recouvrait.
- **Maintenant** (`tagPlace`, microscope v2.3.2) : l'étiquette se place **à côté du point de départ**, en haut à gauche d'abord, puis les autres côtés et de plus en plus loin, et **garde la première place qui ne touche ni le trait ni ses croix d'extrémité**. Près d'un bord, elle est ramenée dans l'image. Elle **évite aussi les étiquettes déjà posées** (deux mesures voisines ne se chevauchent plus). Même rendu à l'écran et dans l'image exportée / envoyée à l'essai.
- Vérifié sur 6 mesures (horizontale, verticale, diagonales, au bord de l'image, deux traits voisins) : 0 point du trait sous une étiquette, 0 chevauchement entre étiquettes, toutes dans l'image.

## [4.168.0] — 2026-11-28 · Courbe d'usure VB selon le nombre de pièces · Claude Code

Suite du microscope relié aux essais (4.167.0).

- **Microscope v2.3.0** : champ « Pièces produites » dans la carte « Enregistrer dans l'essai » (nombre de pièces usinées par l'arête au moment de la photo) ; envoyé avec la photo.
- **Photo** : `pieces` rangé avec `mesures`, `logementId`… ; légende « VB1 = 0,24 mm — T521 · D1 · 600 pièces » ; champ « pièces produites » **éditable sous chaque vignette microscope** (corriger un oubli).
- **Courbe** (`courbeVBHTML`, SVG, polices du système) sous la grille de photos de l'essai : une série par logement, **VB = la plus grande VB mesurée sur la photo**, seuil de fin de vie en rouge pointillé (le seuil saisi dans le microscope), points rouges au-dessus du seuil, infobulle par point. Les photos sans pièces, sans VB étalonnée ou hors microscope ne sont pas tracées.
- **Projection** (`vbProjection`) : droite des moindres carrés, **pièces estimées au seuil** par logement (≥ 2 points, pente positive), prolongée en pointillé jusqu'au seuil. Mention explicite : indication, pas garantie.
- Tests : +8 (séries, tri, VB max, projection, usure décroissante, un point, dessin, légende).

## [4.167.0] — 2026-11-28 · Microscope relié aux essais : photo rapide ou image mesurée · Claude Code

Demande Benjamin : ouvrir le microscope depuis un essai, et pouvoir prendre de simples photos d'aperçu sans mesure.

- **Entrée** : bouton « 🔬 Microscope » dans le bloc photos de chaque essai (visible si un dossier photos est connecté ou si le cloud l'est — comme « ＋ Ajouter des photos »). Le panneau s'ouvre sur CET essai.
- **Deux modes dans le microscope** (carte « Enregistrer dans l'essai », absente hors de l'outil) : **⚡ Photo rapide** = l'image telle quelle, sans mesure ni annotation (sur le live, la caméra reste allumée) ; **📥 Image annotée + mesures** = l'image figée avec ses annotations, plus les mesures VB / entaille / longueur (mm si étalonné, sinon px). Un sélecteur « Logement » (parmi ceux du scénario, ou « aucun ») rattache la photo.
- **Rangement** : `stockerPhotoEssai()` — un seul chemin pour toutes les photos (import classique inclus, refactoré sans changement de comportement) : compression cloud 1280 px / 75 % ou dossier local 1600 px / 82 %. La fiche de la photo reçoit `source:"microscope"`, `mesures[]`, `calibration`, `seuilVB`, `logementId`, `logementLib` et une **légende automatique**. Poids : ≈ 100–250 Ko par image, comme une photo d'essai ; les mesures ne pèsent que quelques octets (la précision vient du calcul fait à la prise, pas des pixels).
- **Vignette** : pastille « 🔬 VB 0,31 mm (+2) », rouge si une VB dépasse le seuil.
- **Échanges** par `postMessage` (la source est vérifiée : seul l'iframe du panneau est écouté). Source du microscope : v2.2.0 (`microscope/index.html`, régénérée par `outils/inclure_microscope.py`).
- Non fait (suite possible) : courbe VB selon le nombre de pièces par logement ; raccourci depuis la tuile logement.
- Tests : +6 (résumé, légende, décodage).

## [4.166.1] — 2026-11-28 · Microscope : plein écran · Claude Code

Retour Benjamin : le microscope ne se mettait pas en plein écran (le microscope embarqué n'avait aucun bouton plein écran ; l'attribut `allow="fullscreen"` de l'iframe n'y suffisait pas).

- **Bouton « ⛶ Plein écran »** dans le titre du panneau (côté outil, donc indépendant de la source du microscope) : l'iframe passe en `position:fixed` plein fenêtre et demande l'API plein écran native quand le navigateur la fournit (barre d'adresse masquée). Sur un navigateur qui ne sait pas (iPhone), le recouvrement suffit.
- **Sortie** : bouton « ✕ Quitter le plein écran » toujours visible, Échap, ou fin du plein écran natif. Le rail de navigation et la pastille Retour sont masqués pendant le plein écran.
- **La caméra n'est jamais coupée** : l'iframe n'est pas recréée, seul son style change. Fermer le panneau sort du plein écran puis détruit l'iframe (caméra éteinte), comme avant.

## [4.166.0] — 2026-11-28 · Outils › Microscope · SeptFons-Dev

Demande Benjamin (28/11) : intégrer son microscope de contrôle d'usure à l'outil. Ligne `prod-163-hotfix` (numéro 4.166 : les 4.164-4.165 appartiennent à la branche `ux-rail` abandonnée). **DEV seulement.**

### Ajouté
- **Outils › Microscope** (`ouvrirMicroscope`, panneau plein écran `microscopePanel`) : caméra USB (DNT DigiMicro Profi testée) ou photo ouverte, image figée affichée en plein cadre, zoom/ajustement.
- **Mesures calibrées** : étalonnage sur un réglet (px/mm indépendant de la résolution), VB, entaille, longueur ; seuil VB fin de vie réglable, au-dessus duquel la mesure passe en rouge avec ⚠.
- **Annotations persistantes** : texte, ovale, rectangle (étiquette facultative), tracé libre ; épaisseur du trait, taille et couleur du texte et des formes réglables et appliquables à toutes ; gomme au clic ; annuler / tout effacer.
- **Image** : auto-contraste à l'image figée (désactivable), retour à l'original, export PNG avec bandeau (date, échelle).
- **Charte** : design SPK (bleu #1B5EA6, filet rouge, Open Sans), boutons à survol animé.

### Architecture
- Le microscope reste **un fichier autonome** (`microscope/index.html`, utilisable seul). `outils/inclure_microscope.py` en range une copie embarquée (`MC_SRC`, entre les repères `MC:SRC:DEBUT/FIN`) et le panneau l'affiche dans une **iframe `srcdoc`** : aucune collision d'identifiants ni de CSS, caméra libérée à la fermeture (iframe détruite). **Après toute modification de `microscope/index.html`, relancer le script.**
- Rien n'est écrit dans les données (IndexedDB, cloud) : le seul résultat est le PNG exporté. Réglages (style, étalonnage) en `localStorage` (`mp_style`, `mp_cal`).
- Entrée de menu : `spk-shell.js` (liste OUTILS). Porte ajoutée à `PROMESSES_UI`.

## [4.163.4] — 2026-11-28 · alignement typographique sur le design system · Claude Code

Retour Benjamin : les polices de mes retouches esthétiques (4.163.1 → 4.163.3) ne collaient pas au design system d'origine.

- **Constat** (styles calculés, comparés aux éléments d'origine) : mes ajouts utilisaient Open Sans en graisse 800 pour les chiffres, alors que le système met les chiffres en **Open Sans Condensed (`--font-disp`) 600, interlettrage serré**, et les libellés en **Open Sans 11 px, 500, majuscules, 0,075 em**. Le grand chiffre de la cellule « Temps de coupe pure » (hérité d'un style en ligne) était lui aussi en Open Sans gras.
- **Correctif** (`spk-app.css`, bloc 4.163.4 + une classe `tc-big` dans le monolithe) : chiffres du bilan de l'OP, de la coupe pure et de son détail en `--font-disp` 600 ; libellés au format du système ; boutons Variante · Dupliquer · Supprimer en majuscules 11,5 px / 600 comme « ★ Scénario réf. » ; onglets revenus à 13 px / 700 / 0,06 em ; fil d'Ariane 15 px / 600 (plus grand qu'avant, sans sortir du système). Plus aucune graisse 800 dans Open Sans.
- Aucun calcul touché.

## [4.163.3] — 2026-11-28 · en-tête du scénario, Bilan de l'OP, coupe pure dépliable, fil d'Ariane · Claude Code

Demande Benjamin (28/11). Ligne de production `prod-163-hotfix`.

- **Boutons Variante · Dupliquer · Supprimer** visibles dans l'en-tête du scénario (`spk-shell.js` : seul « ☆ Scénario réf. » reste dans le menu ⋯). **Suppression à double validation** : deux dialogues successifs (le second : « Dernière confirmation… irréversible »).
- **Tuile « Réponse » → « Bilan de l'OP »** (le nom « Vue d'ensemble » est déjà celui de l'écran d'accueil du rail). Ajout du bloc **« Temps de coupe pure de l'OP »** : un jeton par scénario dont tous les logements sont renseignés, avec l'écart signé à la base (`heroCyclesHTML`, lecture seule). Rien si rien n'est saisi.
- **Cellule « Temps de coupe pure »** : au clic (ou Entrée / Espace), elle se déplie sur le détail par logement : bâtonnets colorés, secondes, **% de la somme**, mention « ≈ » pour un temps calculé, cycle retenu si des outils sont simultanés. État conservé aux re-rendus (`tcDetailOuvert`).
- **Fil d'Ariane** : pastilles de 44 px, texte 16 px gras, l'étape scénario en bleu plein, survol marqué.
- Tests : +4 (bilan : temps affichés, écart signé, base marquée, aucun bloc sans temps). CSS : `spk-app.css`.

## [4.163.2] — 2026-11-28 · onglets de la fiche visibles, bandeau de chiffres rééquilibré, survol · Claude Code

Demande Benjamin (28/11). Ligne de production `prod-163-hotfix`.

- **Onglets Essais · Composition · Suivi** : le fond blanc les rendait imperceptibles. Barre teintée (`--surface-alt`) avec filet bleu, onglets en relief (coins hauts arrondis), actif plein bleu, survol teinté + liseré. Thème sombre compris (variables).
- **Bandeau de chiffres du scénario** : le temps de coupe pure (`foot-cell-tc`, celui qui sert) passe à `flex: 3 1 400px` ; la référence de production (verdict) à `1 1 210px` (au lieu de `2 1 340px`) ; coût et validation à `1 1 150px`.
- **Survol** de chaque partie du bandeau : teinte, liseré bleu de 4 px en haut, ombre douce, chiffre qui grossit ; la boîte de coupe pure se cercle. Pointeurs fins seulement, supprimé sous `prefers-reduced-motion`.
- CSS uniquement (`spk-app.css`) ; aucun changement de calcul.

## [4.163.1] — 2026-11-28 · tuiles logement : temps de cycle, plaquette MABEC au dépliant, survol « Apple » · Claude Code

Correctif-évolution posé sur la **4.163.0 (celle de la PROD)**, pas sur la 165 (branche `prod-163-hotfix`).

- **Tuile logement** : un chiffre « Cycle » (temps de coupe, en s) visible sans déplier, étiqueté « mesuré » ou « calculé » (même règle que le cycle : un temps saisi prime ; sur un essai, un temps absent ou copié de la référence se déduit de la référence — `tempsCoupeEffectifLogement`, lecture seule).
- **Dépliant** : rubrique « Plaquette » en tête — code MABEC (article, « provisoire » si PLA…), désignation du catalogue, référence ISO.
- **Survol** : la tuile se soulève avec un ressort doux (ombre en deux couches, liseré de la couleur d'outil), s'enfonce au clic, la pastille grossit, le détail apparaît en fondu. Réservé aux pointeurs fins (souris) ; rien ne bouge au toucher ; supprimé sous `prefers-reduced-motion`. CSS dans `spk-app.css`.
- **Finitions** (6) : coins plus doux + filets entre les chiffres ; hiérarchie (coût 24 px en bleu, le reste en retrait) ; chevron qui pivote + rubriques du dépliant plus nettes ; focus clavier visible, Entrée / Espace déplient (`tabindex`, `role=button`, `aria-expanded`) ; fondus 0,2 s des panneaux plein écran et du contenu des onglets ; chiffres tabulaires (`tabular-nums`). Tout coupé sous `prefers-reduced-motion`.
- Tests : +4 (référence = mesuré ; essai copié = recalculé « calculé » ; essai saisi = prioritaire ; sans temps = null).

## [4.163.0] — 2026-11-24 · section Checkup : les relevés de charnières de l'atelier, consultés et exportés en Excel · Claude

Demande Benjamin (24/11), gel de l'outil levé pour ce seul chantier : l'application « Contrôle de prise de poste » enregistre chaque ✓ / écart dans `public.checkup_journal` ; l'outil principal doit permettre de le consulter, le filtrer et l'exporter.

- **Outils › Checkup** (nouvelle entrée du menu Outils, panneau plein écran comme Volumes disques). Lecture directe du journal Supabase par la session cloud existante (lecture réservée aux membres) ; états dits clairement : pas connecté, compte non membre, table absente, journal vide, aucun résultat avec les filtres.
- **Trois cartes** : écarts actifs (le dernier relevé de chaque élément décide ; charnières / potentiomètres) sur le nombre de relevés ; contrôles réalisés (une OP, une équipe, un jour d'équipe ; par équipe et par ligne) ; récidives (même élément en écart au moins deux fois).
- **Filtres** : ligne (les 10), référence et OP (qui dépendent de la ligne), équipe Matin / Après-midi / Nuit, statut (Tous / Écarts seuls / Conformes / Annulés), période (Aujourd'hui / 7 jours / 30 jours / Tout).
- **Deux vues** : classée Ligne › Référence › OP (dépliants, relevés du plus récent au plus ancien) ou tableau plat. Colonnes : date et heure, équipe, élément, attendu, relevé, écart, statut, commentaire, version de référence.
- **Export Excel** : un vrai `.xlsx` (OOXML écrit sans bibliothèque, zip sans compression, CRC vérifiés) — dates et heures de vraies valeurs Excel, écarts et valeurs en nombres, en-tête figé avec filtre automatique, 14 colonnes demandées. Le fichier suit les filtres de l'écran.
- Écran en lecture seule : rien n'est écrit dans le journal depuis l'outil principal. Aucune mention de marque, aucun K ni P, aucun coût.
- Tests : contrôles dédiés (valeurs, filtres, cartes, classement, zip / OOXML relu, écran) et une porte de hors-suite. Voir ECHANGES.

## [4.162.5] — 2026-11-24 · un scénario dupliqué recalcule ses temps de coupe · Claude

Retour Benjamin : un scénario EMAG2 dupliqué avec des Vc bien plus hautes sur T521 gardait les temps de la référence. Cause : la duplication copie `tempsCoupe`, que 4.162.4 prenait pour une saisie prioritaire. Règle : un temps strictement égal à celui du logement de la référence, alors que Vc / f / tr/min ont changé, est une copie et se recalcule ; un temps différent reste une saisie. Aucune donnée modifiée. 960 tests | 0 échec (+2).

## [4.162.4] — 2026-11-24 · les temps de coupe des essais se déduisent de la référence · Claude

Décision Benjamin (24/11) : le trajet de l'outil ne change jamais, seul le rythme change ; la broche n'est jamais limitée ; le G97 exige les tr/min. Un logement de scénario d'essai sans temps saisi prend : le temps de la référence (logement non suivi ou mêmes conditions) ; t × (f0·Vc0)/(f1·Vc1) en G96 ; t × (f0·S0)/(f1·S1) dès qu'un côté est en G97 si les deux tr/min sont saisis, sinon rien et la raison est affichée sur la tuile. Rien n'est stocké (calcul à l'affichage) : les scénarios déjà saisis en profitent d'office, un temps saisi à la main prime toujours. La tuile dit « ≈ n logements calculés depuis la référence ». Appariement par numéro d'outil + nom de logement. 958 tests | 0 échec (+6). Non déployé.

## [4.162.3] — 2026-11-24 · la tuile de coupe pure devient un graphique · Claude

Retour Benjamin sur 4.162.2 (police trop claire) : la tuile est posée sur un cartouche blanc à texte foncé, une barre par OP, longueur = temps, couleur au classement (rouge = la plus longue, vert au milieu, bleu = la plus courte), OP affichée cerclée. La place du hors-coupe est réservée (segment hachuré, lu dans `horsCoupe` de l'OP, **pas encore saisissable** : lot 2) ; quand toutes les OP l'ont, le classement se fait sur coupe + hors coupe. Affichage seul. 952 tests | 0 échec. Non déployé.

## [4.162.2] — 2026-11-24 · le temps de coupe pure a sa tuile sur le scénario · Claude

Retour Benjamin sur 4.162.1 : la ligne était dans un dépliant, invisible. Une tuile « Temps de coupe pure » rejoint la bande de chiffres du scénario (à côté du gain annuel) : valeur de l'OP, écart à la référence, chaque OP de la ligne (l'OP affichée soulignée), total par disque. Incomplet : « — » et le nombre de logements manquants. Affichage seul. 952 tests | 0 échec. Non déployé.

## [4.162.1] — 2026-11-24 · le temps de coupe pure est dit comme tel, OP par OP + total · Claude

Demande Benjamin (24/11), après la saisie des temps de coupe EMAG 2 / 356x26 : quand le « cycle » d'une OP vient des temps de coupe saisis, la fiche doit le dire et montrer la coupe de chaque OP et le total.

- La ligne de statut du scénario ne parle plus de « mesures machine » : « temps de coupe pure de l'OP : X s », avec la mise en garde (ni chargement, ni rapides, ni changement d'outil, donc plus court que le pupitre). La cellule cycle du scénario dit « temps de coupe pure (n/n logements) ».
- Nouvelle ligne « Coupe pure par OP » : chaque OP de la référence (l'OP affichée soulignée), puis le total par disque ; si une OP n'est pas renseignée, « total non calculable » et l'OP nommée. Les autres OP comptent avec leur scénario de référence.
- Affichage seul : aucun calcul de gain, aucune donnée modifiée. 952 tests | 0 échec (+1). Non déployé.

## [4.162.0] — 2026-11-12 · le temps machine et le rebut quittent la fiche du poste · Claude

Décision Benjamin (12/11) : séparer le travail du quotidien (prix plaquette contre concurrent, charnière, essais) de la vue d'ensemble. La fiche redevient purement « plaquette » (outillage + pièces détachées) ; le temps machine et le coût du rebut dépendent de la ligne entière et seront chiffrés en un seul endroit, le moteur de la ligne (Outils › Économie de la ligne), au lot 2. Sans ça, l'outil aurait eu deux façons de chiffrer le rebut et le temps, dont une sur des bases fausses (32 €/h non qualifié, « coût disque » qui ne suit pas la gamme).

- Une porte, `AXES_LIGNE_DANS_FICHE = false` : `coutMachinePiece` et `coutRebutPiece` rendent `null` ; tout ce qui en découle se tait (coût pièce, cascade, bilan annuel, « équivalent machine / rebut »), plus le levier productivité par outil, le cycle max du seuil de bascule et le « € machine/pièce » du pied de cycle.
- Les trois gains n'affichent plus que l'outil, avec une phrase qui dit où sont passés temps et rebut. Options : les deux interrupteurs et leurs champs sont masqués, une note explique pourquoi.
- **Rien n'est perdu** : `coutMachineActif`, `coutRebutActif` et `coutDisque` restent dans les données ; le journal de rebut et le taux saisi restent, pour le suivi qualité (la note dit « fait foi pour le suivi qualité »). Les formules restent écrites : les tests d'avant les vérifient porte ouverte, 5 nouveaux tests vérifient la porte fermée.
- **Pas touché** : la simulation prospective de la vue plaquette globale (levier « cycle », Tour 135) chiffre encore un équivalent machine quand on active ce levier. C'est un écran de vue d'ensemble ; il passera par le moteur de la ligne au lot 2.
- 951 tests | 0 échec (+5).

## [4.161.0] — 2026-11-12 · l'économie de la ligne entre dans l'outil : les réponses que le calcul attend · Claude

Décision Benjamin (12/11) : le moteur économique de la ligne, prototypé à part (« V2 », branche `v2`), **entre dans V1** au lieu de vivre dans une deuxième application (pas de double saisie, synchro / iPhone / export déjà là). Il entrera en **remplaçant** les calculs de gain concurrents, pas en s'y ajoutant (ni module optionnel, ni menu dépliable de plus). Ce lot réunit les données ; il ne calcule encore aucun euro.

- **Moteur** (`MoteurLigne`, fonctions pures dans le fichier) : chaque paramètre porte sa provenance (mesuré / saisi / suivi) ; cycle mesuré depuis les temps de coupe (règle des groupes simultanés, tout ou rien), à défaut cycle de référence des options ; montage en service (plusieurs « serie » sur une OP → le plus récent est retenu à titre provisoire et la question est posée) ; le coût horaire de la ligne n'est jamais pris pour un coût complet sans confirmation (D4) ; le « coût disque » des options n'est pas repris (27,52 € en OP10, 13,73 € en OP40 sur EMAG 1 / 356x26 : il ne suit pas la gamme) ; complétude et liste ordonnée des questions. `ImportLigne` lit l'arbre vivant.
- **Données** : `ligne.economie` (coût horaire complet), `reference.economie` (valeur du brut), `op.economie` (montage en service, machines en parallèle, cycle, arrêt au changement, changements groupés, stock aval, rebut outil). Une réponse = `{ v, le, note? }`. **Correctif au passage** : `normalizeReference` ne gardait que ses champs connus ; une réponse posée sur une référence aurait disparu au rechargement.
- **Synchro** : rien à changer côté serveur (l'arbre ligne / référence / OP voyage entier et fusionne clé par clé) ; testé : découpage + réassemblage, et deux réponses saisies sur deux appareils se cumulent.
- **Écran** : Outils › Économie de la ligne — périmètre (ligne active par défaut), jauge de complétude, une question à la fois (Entrée valide, « plus tard »), la suite repliée par famille, les points à compléter dans la fiche du poste à part, « Ce que le calcul sait déjà » avec la provenance et l'effacement d'une réponse. Sur l'export de Matis du 09/11 (EMAG 1 / 356x26) : 44 % connu, 25 questions, OP40 ambiguë (2 montages en série, le plus récent a 3 logements sans prix ni charnière).
- 946 tests | 0 échec (+34) ; vérifié dans le navigateur sur une copie locale de l'export du 09/11 (réponses enregistrées, rechargement, format téléphone 375 px).

## [4.160.3] — 2026-11-11 · la pastille d'enregistrement exporte au clic · Claude

Benjamin : le point en haut à droite (curseur « ? » au survol) n'a aucun effet. C'est `#saveStatus` : indicateur d'état (ambre = enregistré dans ce navigateur, non exporté ; vert = exporté ; rouge = sauvegarde bloquée) qui n'avait qu'une info-bulle. **Décision** : un clic lance l'export de la sauvegarde (même action que Transmettre › exporter), au clavier aussi (Entrée / Espace) ; curseur main, info-bulle complétée « cliquer pour exporter une sauvegarde ».

## [4.160.2] — 2026-11-11 · l'écran de chargement s'affiche enfin, plus de reste de l'ancienne mise en page · Claude

Benjamin : « encore des spectres de l'ancien design au démarrage ». **Cause réelle** (mesurée image par image dans Chrome) : l'écran de chargement du 4.127 n'a jamais existé dans la page. Le fichier n'a pas de vraie balise `<body>` (le corps commence implicitement à `.wrap`) ; le `<div id="spkBoot">` avait été inséré après la première balise `<body>` du fichier, qui est dans le gabarit du rapport de validation (une chaîne JavaScript). Résultat : aucun écran couvrant, donc l'ancienne en-tête et l'ancienne barre d'outils se voyaient quelques images avant que la coque pose le rail — les 4.145.2 et 4.145.3 corrigeaient le bon mécanisme, sur un écran absent. **Correctif** : le div est posé juste avant `.wrap` (vrai début du corps) et retiré du gabarit du rapport (où il traînait aussi). Mesure après : écran de chargement affiché dès la première image, rail déjà posé dessous, plus aucune image avec l'ancienne barre d'outils. Nouvelle porte dans `build_harness.py` : l'écran de boot doit précéder `.wrap` et n'exister qu'une fois.

## [4.160.1] — 2026-11-11 · le Plan de conversion ne compte plus la vue OP en plus de la vue machine · Claude

Benjamin : des postes OP 10-40 apparaissaient parmi les cases « Postes comptés » du Plan de conversion. **Constat** (parseur de l'outil lancé sur les vrais fichiers, lecture seule) : l'ancien Pareto du 14/10 est en vue OP (OP 10 à 40, + PCI, WEISSER, HESSAPP), le fichier MAJ du 20/10 en vue machine (EMAG 1 à 3) ; OP 10+20+30+40 = EMAG 1+2+3 = 311 400 EUR. Le parseur lisait bien le fichier : c'est le fichier qui portait deux vues possibles. **Correctif** : `conso2025SectionsParDefaut` — si des postes OP et EMAG coexistent, la vue OP est exclue par défaut du calcul et des cases (jamais comptée en plus) ; à la lecture d'un fichier, message dédié (vue OP + machine : OP décochée ; vue OP seule : demander la vue machine à Matis). Un fichier en vue OP seule reste lu tel quel. 912 tests (+1).

## [4.160.0] — 2026-11-10 · le fond de la fiche d'essai dit la maturité des bruts · Claude

Benjamin : colorer le fond de la fiche d'essai en bleu, vert ou gris selon la maturité — bleu = non mûrs, vert = frais, gris = ok (mûrs). La fiche porte une classe `mat-jeune` / `mat-frais` / `mat-ok` (rien si la maturité est inconnue), teintée à 11-12 % de la couleur dans le fond de la fiche ET de sa barre repliée (`spk-app.css` colorait déjà la barre selon la conformité : la teinte de maturité passe devant, la conformité reste lue sur le liseré du haut et la pastille « ✓ Conforme »). Les pastilles de la ligne de maturité reprennent les mêmes couleurs (non mûrs bleu, frais vert, mûrs gris). 911 tests | 0 échec (+1) ; vérifié dans Chrome (fonds calculés pour 2 j, 4 j, 8 j et sans valeur ; capture : fiche repliée teintée en vert pour 4 j).

## [4.159.1] — 2026-11-10 · la maturité des bruts en trois niveaux · Claude

Benjamin : « mûrs à partir de 5 jours, frais entre 3 et 4 jours, non mûrs jusqu'à 2 jours ». Remplace le seuil unique (4 j) de la 4.159.0 : `maturiteValidation` rend `ok` (≥ 5 j, « ✓ mûrs »), `frais` (3–4 j, « ◐ frais ») ou `jeune` (≤ 2 j, « ⚠ non mûrs », en rouge) ; deux seuils réglables (« mûrs dès … j · frais dès … j », fiche d'essai, valables pour tous les essais, 5 et 3 par défaut ; le seuil « frais » ne dépasse jamais le seuil « mûrs »). Information, jamais un verdict. 910 tests | 0 échec ; vérifié dans Chrome (J310 = 4 j frais, J311 = 3 j frais, J312 = 2 j non mûrs, J305 = 9 j mûrs ; seuil « mûrs » réglé à 6 pris en compte).

## [4.159.0] — 2026-11-10 · jour de l'année, calendrier, maturité des bruts calculée et validée · Claude

Benjamin : un calendrier qui affiche le jour de l'année au moment de l'essai pour valider automatiquement la maturité des bruts, sachant que le jour de l'année de coulée est marqué sur les bruts — « à toi de décider ». **Décision** : on saisit le jour marqué sur le brut et l'outil CALCULE (plus de comptage à la main). Fonctions pures : `jourDeLAnnee` (10/11/2026 = J314, bissextiles gérées), `dateDepuisJour`, `maturiteDepuisCoulee` (date de l'essai − jour de coulée ; passage d'année : essai le 5/01/2026, coulée J360 = 10 j, l'année précédente bissextile comptée), `dateDeCoulee`, `maturiteValidation`, `synchroMaturiteEssai`. **Essai** : nouveau champ `jourCoulee` (1–366) ; quand la date ou le jour de coulée change, `maturiteBruts` est recalculée — la valeur que tous les rapports, exports et comparatifs lisaient déjà, donc rien d'autre ne change ; elle est en lecture seule (« calculée ») tant qu'un jour de coulée valide existe, et reste saisissable à la main sinon. La fiche d'essai dit « essai = J314 », « coulée le 01/11/2026 » et le rapport d'essai ajoute « (coulée J305) ». **Validation** : seuil mini réglable (champ « seuil mini » dans la fiche, global, 4 jours par défaut — la valeur des essais de référence de l'atelier, à ajuster) : ✓ mûrs ou ⚠ bruts jeunes (2 j < 4 j) ; information, jamais un verdict ni un blocage. **Calendrier** (bouton 📅) : grille du mois, chaque case porte son jour de l'année (J…), le jour d'essai et le jour de coulée sont repérés, navigation de mois en mois (passage d'année compris) ; cliquer un jour fixe le jour de coulée. 908 tests | 0 échec (+14) ; vérifié dans Chrome (saisie J312 → 2 j « bruts jeunes », J305 → 9 j « mûrs », calendrier de novembre 2026 avec J305 à J334, clic sur le 5 novembre → J309, maturité 5).

## [4.158.1] — 2026-11-10 · le MABEC d'un essai n'est plus celui de la référence · Claude

Benjamin : dans la composition des outils des scénarios, le détail affiche toujours la référence et le MABEC du scénario de référence malgré un changement de plaquette (EMAG 2 OP40, T548/T549). **Constat sur les vraies données** (lecture seule) : les logements portent deux champs, `codeArticle` (celui qu'on saisit : PLA002 / Z000 455 182, à jour) et un ancien doublon `mabec` (posé par l'import du classeur de Matis, copié avec le scénario) qui gardait « Z000 513 527 », le MABEC de la référence ; les lecteurs qui lisent `mabec` d'abord (Vue CPP, composition par OP) affichaient donc celui de la référence. **Correctif** : une seule vérité, `codeArticle` — `alignerMabecLogement` réaligne le doublon à la normalisation (donc à l'ouverture des données déjà enregistrées : les essais existants se réparent au rechargement) et à chaque saisie ; quatre lecteurs lisent maintenant `codeArticle` d'abord ; un MABEC ancien seul (sans codeArticle) est conservé, une réécriture de casse ou d'espaces ne change rien. 894 tests | 0 échec (+4).

## [4.158.0] — 2026-11-10 · le fichier central des volumes disques, deux colonnes d'années · Claude

Benjamin : un fichier central éditable pour les volumes de disques, comme pour les plaquettes, avec deux colonnes d'années (2025 / 2026) éditables ; les économies se calculent sur la colonne 1 (défaut) ou la colonne 2 (option) ; les volumes déjà saisis sont de 2025. **Modèle** : une ligne = une référence d'une ligne de production (EMAG 1 › 356x26 RPI), clé `volCle(ligne, référence)` (casse et espaces ignorés) ; stocké dans `planReglages.volumes` ({ annees:[2025,2026], colonne, valeurs }) — il voyage donc avec le suivi, l'import et la synchro sans nouvelle clé. Le volume que TOUS les calculs lisent reste `ref.productionAnnuelle` : le fichier l'alimente avec la colonne choisie (`volumesAppliquer`, avec la trace de `enregistrerVolumeAnnuel`) — aucun calcul n'est touché. **Amorçage** (`volumesAssurer`) : les volumes saisis sont versés dans la colonne 1 (2025), la 2 est vide ; les références créées plus tard entrent avec leur volume ; avant amorçage, rien ne change et aucune année n'est dite. **Panneau** Outils › « Volumes disques » : tableau éditable (deux colonnes, intitulés d'années modifiables, colonne « utilisé aujourd'hui », totaux), sélecteur « Les économies se calculent sur », export et import CSV (en-têtes Ligne ; Reference ; année 1 ; année 2 ; import tolérant — casse, espaces, guillemets, virgule — qui ne crée aucune référence et signale les inconnues et les lignes illisibles). Saisir la colonne de calcul met la référence à jour aussitôt ; changer de colonne montre d'abord le nombre de références qui changent et celles SANS volume (leurs €/an ne se calculent plus tant que la case est vide), puis prend un instantané. Le champ « Disques / an » des Options écrit dans la colonne de calcul. L'année utilisée est dite dans le bandeau « Production annuelle » et la consommation annuelle. 890 tests | 0 échec (+17) ; vérifié dans Chrome (amorçage en 2025, saisie 2026 sans effet sur le calcul, bascule en 2026 avec dialogue, entrée de menu).

## [4.157.0] — 2026-11-10 · signes des économies inversés, fiche d'essai qui ne se replie plus · Claude

Benjamin : (1) les économies étaient précédées d'un « + » vert et les dépenses d'un « − » rouge — l'inverse est plus explicite : économie = « − » vert, surcoût = « + » rouge ; (2) saisir la date et l'heure dans un essai replie la fiche détaillée. **Signes** : une même convention partout — l'outil mélangeait déjà les deux (plan de conversion, simulateur prix, vue plaquette en « − », verdicts et tuiles en « + ») ; une cinquantaine d'affichages de gains passent en « − » (verdict et décomposition, tuiles par outil, synthèse, Accueil, carte atelier, pouls des lignes, bilan client, dossier de visite, vue plaquette globale, plan de conversion), heures machine gagnées comprises ; les couleurs (vert = gain) ne changent pas. Gardent leur signe naturel les écarts de COÛT (€/pièce, % vs base, écart vs théorie), la vie en % (« + 50 % de vie »), et les surcoûts (« dont ajouts hors référence »). **Fiche d'essai** : le bloc « Contexte » (date, heures, but…) est ouvert tant que tout est vide et se repliait dès qu'un champ était rempli, donc en pleine saisie ; `memoriserOuvertureEssai` (focusin + change, en capture) marque le contexte et la fiche « ouverts » avant le re-rendu. 873 tests | 0 échec (+3, deux attendus du bilan client et de l'atelier mis au nouveau signe) ; vérifié dans Chrome (heure saisie, contexte et fiche restent ouverts).

## [4.156.0] — 2026-11-10 · finition piste inter + exter en simultané : battement partagé, axes par outil · Claude

Benjamin : EMAG 2 356 OP40, essai « SNGN 090416 F SL500 G96 S700 F0,25 » — charnière 50 atteinte sur T548 et T549 mais « 11 mesures à saisir » alors que les battements sont saisis ; et la fiche de relevé répète Inter et Exter pour chaque outil. **Constat sur les vraies données** (lecture seule) : T548 (finition piste extérieure) et T549 (piste intérieure, `simultaneAvecPrecedent`) usinent le même disque ; le battement est saisi UNE fois par pièce, sur T548 ; les 11 relevés de T549 portent le Ra inter mais pas de battement, donc `essaiStats` les comptait « manquants » et l'essai restait « en cours » à 50/50 (simulation sur une copie : « ok » dès qu'ils ne comptent plus). **Statut** : un relevé de membre d'un groupe simultané sans battement n'est plus « manquant » si un autre membre du groupe en porte un pour la MÊME pièce (`battementPartage` dans `essaiStats`) ; hors groupe, ou pièce différente, comportement inchangé. **Fiche de relevé** : (1) le battement ne se demande que sur l'outil de tête du groupe (`battementSurLaTete`), le membre voit la consigne ; (2) `axesParDefautLogement` : chaque outil ne propose que son axe — déduit des relevés déjà saisis, sinon de la désignation (« extérieure » → Exter, « intérieure » → Inter, « droite »/« gauche ») — et les pastilles se retiennent PAR LOGEMENT (`axesOnLog`) ; (3) **bug trouvé** : les pastilles d'axes (Inter/Exter, Droite/Gauche) se rangeaient sous leur libellé alors que les champs lisaient `cs_<id>` / `batt` — basculer une pastille ne cachait jamais rien, d'où les doublons ; pastille et champ lisent maintenant la même clé. 870 tests | 0 échec (+11) ; vérifié dans Chrome (fiche T548 : battement + Ra Exter ; T549 : Ra Inter seul, pas de battement ; statut « ok »). La capture d'écran de la fiche a expiré (rendu lent), la vérification est faite par le DOM.

## [4.155.0] — 2026-11-10 · un essai part de la référence, et les tuiles disent ce qui a changé · Claude

Benjamin : (1) à la création d'un scénario pour de nouveaux essais, la composition des outils doit rester celle de la production par défaut, la changer étant optionnel ; (2) un essai ne touche qu'un ou deux logements : afficher sur la tuile ce qui est modifié par rapport au scénario de référence (classeur Matis), avec les conditions de coupe et les charnières visées. **Référence** : `scenarioReferenceDe()` = la ★ (baseline), sinon la prod du jour (règle 4.114). **Création** : « + Scénario » ouvre sur tous les écrans le choix « Comme la référence ★ » (défaut : `copierScenarioSansEssais()` — mêmes outils, logements et conditions, sans essais ni rebuts, identifiants neufs, jamais ★), « Comme un autre scénario » (liste) ou « Scénario vide » ; `creerVariante()` en dérive. **Tuiles** : `ecartsOutilVsReference()` (pure, lecture seule) apparie outils par numéro et logements par nom (casse ignorée, plaquette comparée par `normIso`) ; sur la tuile de la composition (`apercuLogementHTML`) : pastille « modifié vs réf. » / « = réf. » / « outil nouveau », ancienne plaquette en petit, et `Vc 350 → 400 · charnière visée 300 → 120` (seulement les valeurs qui diffèrent) ; sur la ligne de la fiche repliée (`outilCarteHTML`) : logements modifiés en évidence avec plaquette, Vc ou S (G97), f, ap, κr, charnière visée, les autres en gris « = réf. », un logement retiré signalé. Jamais de K ni de puissance. **Correctif 4.154.1 découvert à l'écran** : `suggestionDepuisArbre` se suggérait le logement en cours de saisie lui-même, donc l'ancien MABEC revenait ; le logement est maintenant exclu (`exclure`). 859 tests | 0 échec (+11 depuis 4.154.0) ; vérifié dans Chrome : dialogue de création, copie de la composition, MABEC vidé en changeant l'ISO, tuile « modifié vs réf. ».

## [4.154.1] — 2026-11-10 · changer la plaquette d'un logement met le MABEC à jour · Claude

Benjamin : en modifiant une plaquette dans la composition des outils, le MABEC garde celui de la plaquette précédente. **Cause** : `writeFieldValue` ne remplaçait MABEC et prix que si le nouvel ISO était connu (catalogue ou suivi) ; sinon l'ancien MABEC restait. Dans l'autre sens, un MABEC changé ne changeait l'ISO que s'il était vide. **`synchroniserPlaquetteLogement(l, champ, avant)`** (pure) : ISO vers une AUTRE plaquette connue → MABEC, prix, arêtes et charnière de la nouvelle ; vers une plaquette INCONNUE → MABEC vidé (le logement retombe dans « non codées »), prix/arêtes/charnière conservés et visibles ; retouche d'écriture (casse, espaces, séparateurs : `normIso`) → rien ; ISO d'abord vide → comportement 4.89 inchangé ; MABEC vers un article connu → l'ISO suit. Les essais figés ne bougent pas. 845 tests | 0 échec (+7).

## [4.154.0] — 2026-11-10 · supprimer un article du catalogue, avec ses logements en main · Claude

Benjamin : la SNGN 090416 F SL500 apparaît au catalogue avec le MABEC « NC » — comment la supprimer, avec avertissements et une liste pour remplacer les logements concernés. **Cause de la ligne « NC »** : « Regénérer depuis l'outil » (`catalogueSeed`) traitait le « NC » saisi à la main comme un vrai MABEC et créait un article « NC » ; « Appliquer les prix » (`catalogueAppliquer`) pouvait alors repricer tous les logements non codés. Les deux ignorent désormais les logements non codés (`logementNonCode`), et « NC » est refusé comme vrai MABEC. **Suppression** : bouton « 🗑 Supprimer » par ligne ; `catalogueUsagesMabec()` liste les logements (ligne · OP · outil · correcteur) ; le dialogue avertit (prix qui ne suit plus le catalogue, économies/Plan/vue plaquette qui ne les comptent plus) et propose une liste : reporter les logements sur un autre article (libellé et prix repris) ou les laisser sans code (ils retournent dans « non codées »). `catalogueSupprimerArticle()` refuse un article inconnu, un remplaçant inconnu ou identique ; le plan de conversion de l'article supprimé est retiré (annoncé dans le dialogue) ; instantané de secours avant. **Bug de coque trouvé en vérifiant** (`spk-app.css`) : `.panel{z-index:80}` écrasait le `z-index:120` de `.panel-dialog`, donc tout dialogue ouvert depuis un grand panneau (Catalogue, Plan…) s'ouvrait DERRIÈRE lui, invisible — y compris « Uniformiser les libellés » ; réglé par `.panel.panel-dialog{z-index:120}`. 838 tests | 0 échec (+8) ; vérifié dans Chrome (dialogue visible, 3 logements reportés de PLA001 sur PLA002).

## [4.153.1] — 2026-11-10 · non codées : le vrai MABEC se donne tout de suite, mise en page réparée · Claude

Benjamin : certaines plaquettes de la liste devraient avoir un vrai MABEC, et le bouton « Créer l'article provisoire » débordait du cadre et de la fenêtre. **Vrai MABEC** : chaque ligne de l'encadré a un champ « Vrai MABEC » — renseigné, `catalogueCreerProvisoire(cle, libelle, prix, mabecReel)` crée l'article sous ce code (pas de PLA) ; si l'article existe déjà au catalogue, les logements y sont **rattachés** (libellé et prix du catalogue, prix tapé ignoré, rien recréé) ; `plaquettesNonCodees()` signale l'article existant (`existant`) et le bouton devient « Rattacher à … ». Un code PLA### n'est pas accepté comme vrai MABEC. Vide, le comportement 4.153.0 (code provisoire) est inchangé, et le remplacement ultérieur se fait toujours sur la ligne de l'article. Message de fin : nombre de logements codés (et pas seulement ceux dont le prix change). **Mise en page** : le tableau est remplacé par une carte par plaquette qui passe à la ligne (libellé, vrai MABEC, prix, bouton, puis une ligne d'info) ; plus aucun débordement (mesuré à 1280 px : boîte 97→1152, bouton 1020→1140). 830 tests | 0 échec (+5).

## [4.153.0] — 2026-11-10 · les plaquettes en essai non codées entrent au catalogue (MABEC provisoire PLA###) · Claude

Benjamin : l'essai EMAG1 OP40 avec la SNGN 090416 F SL500 non codée, prix passé à 7,90 au catalogue, logement inchangé. **Cause** : le catalogue et `catalogueAppliquer` ne reconnaissent un article que par son MABEC ; sans MABEC (vide ou « NC »), le logement n'est jamais touché. **Décision (Benjamin)** : créer la plaquette au catalogue sous un code provisoire `PLA001`, `PLA002`… remplacé par le vrai MABEC quand Matis codifie. **`plaquettesNonCodees()`** regroupe les logements sans code par désignation ISO sans séparateur ni casse (`normIso`) — « SL500 » = « SL 500 », « 090416-F » = « 090416 F » ; **`catalogueCreerProvisoire()`** pose le PLA### sur tous les logements du groupe, unifie le libellé, crée l'article et propage le prix (refus si prix absent ou nul) ; **`catalogueRemplacerMabec()`** remplace le PLA### par le vrai MABEC sur l'article et ses logements (refus si vide, provisoire ou déjà pris). **Écran** : encadré « Plaquettes en essai, non codées » en tête du catalogue (libellé et prix éditables, bouton « Créer l'article provisoire »), lignes PLA en ambre avec badge « non codé » et champ « Vrai MABEC », champ MABEC du logement en ambre. **Saisie** : `catalogueParIso` retrouve l'article même si l'ISO est écrit autrement — taper l'ISO dans un logement propose PLA### et le prix. Aucun changement de format. À l'export rev435 : SL500 = 6 logements (OP40 T548/T549/Classeur Matis, 3 prix), LKT640 = 4 logements OP10 T50013 (dont une piste à 38 € à passer à 5 €). 825 tests | 0 échec (+14).

## [4.152.0] — 2026-11-10 · la vue plaquette globale : où elle sert, ce qu'elle rapporte déployée au global · Hermes

Spec `SPEC_VUE_PLAQUETTE_GLOBALE_2026-11-10.md` (décisions Benjamin du jour : clé = désignation ISO, extrapolation à trois leviers cumulables avec le prix en variable de départ, les trois écrans d'un coup). **`usagesPlaquette()`** (pure) : tous les usages d'une désignation ISO dans les scénarios de production de chaque OP (série du jour sinon ★, règle 4.114) — ligne, référence, OP, MABEC + désignation, plaquettes/an (`plaquettesParAn`), coût annuel ; la clé ignore tout séparateur (« CNGX 120716 » = « cngx120716 ») ; un usage sans volume/prix/arêtes/charnière est listé avec son manque et exclu du total. **`extrapoleGlobale()`** (pure) : SIMULATION « si cette plaquette était déployée au global, à conditions égales » — levier **prix** (variable de départ), **charnière** (la vie cible remplace la visée de chaque usage), **temps de coupe** en **axe machine séparé, jamais sommé à l'outillage** (constitution §2 quater) et chiffré seulement là où temps de coupe et taux horaire existent ; ailleurs « cycle non chiffré », nommé. **Trois écrans** : Catalogue (« Où ? » par article), Plan de conversion (« usages » par ligne d'article), « Ailleurs dans l'usine » (les plaquettes du scénario + « Extrapoler avec la vie mesurée » pré-remplie par `charniereReelle`). Un dialogue unique (`panneauUsagesHTML`) recalculé à la frappe (délégation globale), étiquette SIMULATION obligatoire, jamais additionné aux gains actés/projetés. 811 tests | 0 échec (+8).

## [4.151.0] — 2026-11-10 · les conditions de coupe se tapent une fois · Hermes

Étape 2 de `DEMANDE_ETAPE_2_CONDITIONS_DE_COUPE_A_HERMES_ZCODE.md` (mesures : 9 groupes simultanés sur 9 avec Vc/f identiques recopiés, 0 groupe divergent ; 18 scénarios sur 86 avec Vc/f renseignés). **Le rangement des données ne change pas** (format 8, tout reste sur le logement) — c'est l'endroit de la saisie qui bouge. **Bloc « Conditions de coupe » du groupe** (`conditionsGroupeHTML`, rendu une fois en tête de chaque groupe d'outils simultanés) : mode, vitesse, avance, κr, rε, ap se tapent une fois et sont recopiés à l'écriture dans tous les logements du groupe (`ecrireConditionsGroupe`). Les champs correspondants disparaissent des logements tant qu'ils valent la valeur du groupe ; un lien « différent sur cet outil » rouvre le champ (état de session). Un scénario existant divergent s'ouvre SANS écrire une seule valeur (test octet pour octet) ; l'écrasement n'arrive que si l'utilisateur retouche le bloc. **Une seule définition des groupes** : `groupesSimultanes()` remplace les quatre copies locales (cycle, verdict par outil, référence du verdict, aperçu de composition). **Mode G96/G97** : champ additif `modeVitesse` sur le logement ; en G97 la rotation se range dans `sBroche` (jamais dans `vc`) et le libellé/la vitesse suivent (« S (tr/min) ») — aucun calcul ne peut lire des tr/min comme des m/min ; les puces d'essai et la fenêtre « modifié depuis » affichent le bon libellé. Aucune conversion automatique : les scénarios dont le NOM porte G97/S+chiffres se proposent dans Options → « Conditions de coupe » pour confirmation ligne par ligne (la valeur tapée n'est jamais modifiée). **L'essai fige ses conditions** : « Aligner sur le scénario » disparaît dès qu'un relevé existe (garde en profondeur dans le handler) ; le bandeau devient une information ; bouton « Nouvel essai avec les conditions actuelles » ; l'instantané (`snapshotLogements`) fige mode et rotation ; en tête d'essai, les conditions figées se lisent par groupe (`conditionsEssaiGroupeHTML`). 803 tests | 0 échec (+13) ; vérifié à l'écran (fiche à 2 outils simultanés, fiche à 1 outil, essai avec et sans relevé) ; comptage sur export réel rev435 inchangé avant/après ouverture des fiches.

## [4.150.1] — 2026-11-09 · détails d'affichage · Claude

Étape 1 de `DETAILS_SAISIE_2026-11-09.md` : uniquement de l'affichage, format de données inchangé. **Unité** : `libelleEntete()` garde la casse de l'unité entre parenthèses dans les en-têtes de colonne — « Ra (µm) » s'affichait « RA (MM) » (majuscule de µ = Μ), à l'écran et dans les rapports. **Libellés** : tampon « FAILED » → « Hors course » (verdict, tuile, tableau comparatif, fenêtre de clôture) ; plus de « Gain/an +0 € » sur une tuile sans écart ; « Ailleurs dans l'usine » compte les postes sans volume en une ligne au lieu de répéter « volume à saisir ». **Champs numériques** : flèches d'incrément retirées partout (retour sur le choix v4.101 ; les touches ↑ ↓ restent). 790 tests | 0 échec.

## [4.150.0] — 2026-11-09 · les observations des essais ne se perdent plus · Claude

Benjamin : « copie la phrase dans l'essai actuel et fais le nécessaire pour que les observations des essais ne disparaissent plus jamais ; l'écran Mémoire est inutile ». **Donnée** : la phrase « Talon au debut de la piste inter à partir du disque 50 en évolution » (jusque-là seulement dans le détail d'arrêt) copiée dans les observations de l'Essai 1 du scénario OP30 Hessapp (rev 44). **Garde-fou serveur** (`supabase/migrations/20261109_journal_textes.sql`, appliquée sur cxjf + durcissement) : table `sync_textes` append-only et dédupliquée ; trigger `sync_shards_textes` AVANT toute mise à jour ou suppression d'un scénario : tout texte (observations, conclusion, objectif, détail d'arrêt, motif du scénario) qui n'est plus contenu dans la nouvelle version est archivé avec auteur, révision et date — fusion entre appareils, essai déplacé, supprimé ou champ vidé compris. Prolonger un texte n'archive rien ; jamais purgé (l'historique, lui, ne garde que 10 versions). Reprise : 26 textes issus de l'historique et des sauvegardes du 09/11. Lecture par SQL (RLS sans politique, droits anon/authenticated retirés, fonctions à search_path fixé). Testé : vidage, prolongement, suppression, nettoyage. **Écran « Mémoire des essais »** : retiré du menu Outils (jugé inutile) ; les fonctions restent dans le code, appelables (`ouvrirMemoireEssais()`). 787 tests | 0 échec.

## [4.149.1] — 2026-11-09 · boutons « Fermer » réparés · Claude

Vu dans la console de Benjamin : `Uncaught ReferenceError: fermerPanneau is not defined`. Six boutons (Fermer/Annuler de la fusion Classeur Matis, Fermer et Restaurer de la fenêtre d'annulation d'un geste, Fermer de la déclinaison d'un scénario) appelaient `fermerPanneau()`, un ancien nom disparu : le clic levait l'erreur et ne fermait rien. Remplacés par `fermerPanneaux()`. Porte `lot4149Fermer` : plus aucun appel à `fermerPanneau(` dans la source. 777 tests | 0 échec.

## [4.149.0] — 2026-11-09 · vue générale des économies depuis le catalogue · Claude

Benjamin : « je veux une vue générale depuis la page catalogue, une popup qui signale les économies (outil de vente pour moi) ». Rien de nouveau à calculer : `economiesGenerales()` réunit le PLAN DE CONVERSION (somme des `gain` de `planLignes()` : économie annuelle simulée, prix et/ou durée de vie cibles, article par article) et le SUIVI D'ESSAIS (`pipelineLignes()` : acté en série, potentiel en essai). Bouton « 💶 Voir les économies » dans le catalogue → fenêtre (3 chiffres clés, 10 premiers articles, articles non chiffrés signalés, lien vers le Plan). Les prix du catalogue alimentent le Plan : modifier un prix change les chiffres (testé). L'affichage des économies dans l'atelier redevient une option éteinte par défaut (il polluait l'écran de saisie). 777 tests | 0 échec (+2).

## [4.148.1] — 2026-11-09 · libellés éditables en place, uniformisation lisible, économies atelier par défaut · Claude

Benjamin : « les libellés doivent aussi être éditables, l'uniformisation ne marche pas, les économies dans l'atelier ne s'affichent pas ». **Cause de l'uniformisation** : `dialogueConfirmer` échappe son texte (le HTML passe par `opts.html`) ; la fenêtre de confirmation de 4.146 affichait les balises `<b>`/`<br>` en clair, illisible — même défaut dans « Prix propagés » et la lecture des consommations 2025 (corrigés, texte brut avec retours à la ligne). **Libellés** : la colonne montre le libellé réel (plus un placeholder grisé), Entrée applique ; chaque libellé vu est un bouton qui l'adopte pour tout l'article. **Atelier** : le bloc économies s'affiche par défaut (`ecoAtelier === false` pour le masquer) — l'option posée dans le catalogue pouvait être absente ou écrasée par la synchro d'un autre poste. 775 tests | 0 échec (+3) ; vérifié dans le navigateur (adoption d'un libellé, fenêtre lisible, bloc atelier).

## [4.148.0] — 2026-11-09 · le catalogue devient la base de saisie ; économies dans l'atelier · Claude

Benjamin : « le catalogue doit être interactif : changer les prix, modifier les libellés depuis l'outil pour exporter ensuite — l'outil devient la base de saisie de Matis ; si on modifie les prix ici, le prix des logements et les économies se mettent à jour ; une option pour montrer les économies dans l'atelier ». **Édition en place** : le prix (virgule acceptée, vide/nul/illisible refusé) et le libellé de chaque article s'appliquent immédiatement aux logements de CET article (`catalogueChangerPrix`, `catalogueChangerLibelle` ; `catalogueAppliquer(cat, seulMabec)` et `catalogueUniformiserLibelles(appliquer, seulMabec)` limitent la propagation), avec instantané de secours et message d'état. **Ajout d'article** (`catalogueAjouterArticle` : MABEC en majuscules, doublon refusé). **Économies** : rien à brancher, `bilanAnnuel()` lit le prix de chaque logement — les tests prouvent que doubler le prix double le gain. **Atelier** : case « Montrer les économies dans l'atelier » (`planReglages.ecoAtelier`, voyage avec le suivi) → bloc `atelierEconomieHTML` : économie annuelle du scénario vs référence et coût plaquette par pièce du logement mesuré. 772 tests | 0 échec (+8) ; vérifié dans le navigateur (édition d'un prix : 7 logements mis à jour).

## [4.147.0] — 2026-11-09 · les relevés d'essai suivent leur logement · Claude

Benjamin : « les derniers essais Hessapp OP30 sont bancals, suivi incomplet malgré tous les relevés effectués ». **Cause** : un relevé d'essai désigne son logement par `logementId` ; quand les logements d'un scénario sont recréés (réimport du classeur Matis, « Aligner sur le scénario » qui remplaçait tout l'instantané `params.logements`), les anciens identifiants disparaissaient et les relevés restaient accrochés à un logement fantôme : présents dans le tableau, absents du suivi et de la progression. Rien n'était perdu. **Correctif** : `reporterReleves(es, anciens, courant)` refait la correspondance par la POSITION physique (numéro d'outil + nom du logement, la même clé que l'affichage) ; « Aligner sur le scénario » l'appelle avant de remplacer l'instantané ; `rattacherReleves(sc)` répare au chargement (normalizeScenario) les instantanés restés sur d'anciens identifiants — idempotent, un relevé sans correspondance n'est jamais deviné. **Données** : les deux essais OP30 Hessapp ont aussi été rattachés directement dans le cloud (sync_shards, rev +1, `modifie_par` « correction suivi essais OP30 09/11 »), et les conditions de coupe de l'Essai 1 (Vc 650, f 0,25 sur T5/T6) restaurées depuis `sync_historique`. 764 tests | 0 échec (+6).

## [4.146.0] — 2026-11-09 · conclusion dans chaque essai ; uniformiser les libellés des plaquettes · Claude

Benjamin : « un champ commentaire dans les essais, pour des commentaires et conclusions ; comment connaître le prix des plaquettes issues du XLS de référence de Matis ; comment uniformiser le libellé des références plaquettes qui ont plusieurs libellés ». **Essais** : `essai.conclusion`, texte libre multi-ligne (textarea) TOUJOURS visible sous la progression de l'essai (le champ « Observations », lui, restait une ligne dans le bloc « Contexte » replié) ; synchronisé (champ de l'enregistrement du scénario), imprimé dans la fiche et dans le rapport d'essai (section « Conclusion »). **Prix** : ils viennent de la colonne G des feuilles « Coût pièce » du classeur de Matis (D = MABEC, C = ISO, F = arêtes, H = DDV) à l'import, puis le Catalogue les consolide (un MABEC = un prix, divergences signalées) ; sur les données réelles du cloud : 371 logements, 347 avec un prix (94 %), 320 avec un MABEC, 26 MABEC distincts, 1 seul en prix divergents. **Libellés** : sur ces mêmes données, 10 MABEC sur 26 portent plusieurs libellés (48 libellés distincts, 45 une fois les espaces ignorés). Le Catalogue affiche maintenant, par article, tous les libellés vus avec leur fréquence, un champ « Libellé retenu » (vide = le plus fréquent, proposé en grisé) et un bouton « Uniformiser les libellés » : simulation, rapport par article, confirmation, instantané de secours, puis recopie dans `logement.ref` (et `article` s'il portait l'ancien libellé) — ni prix, ni arêtes, ni essais ne bougent. Le libellé retenu fait l'aller-retour par le CSV du catalogue (colonne « Libelle ISO ») et survit à « Regénérer depuis l'outil ». 758 tests | 0 échec (+7).

## [4.145.3] — 2026-11-09 · l'ancienne mise en page n'est plus entrevue au chargement · Claude

Benjamin : « encore des spectres ». **Cause réelle** : le monolithe levait l'écran de chargement (`data-pret`) à son premier rendu, or la coque (`spk-shell.js`, chargé en `defer`) n'avait pas encore posé le rail ni la nouvelle en-tête : l'ancienne mise en page se voyait un instant. **Correctif** : dans le livré, le build retire cette levée (étape 1 bis) et `spk-shell.js` la fait lui-même, planifiée dès son démarrage puis deux images plus tard (rail posé et mis en page) ; le filet à 5 s reste. Le monolithe seul (hors coque) garde son comportement.

## [4.145.2] — 2026-11-09 · plus de restes de l'ancien design au chargement · Claude

Benjamin : « il y a encore des spectres de l'ancien design au chargement de l'app ». Causes : le `theme-color` (graphite #23282b) et le manifeste (fond crème #ece8df de l'ancienne charte, visible sur l'écran de lancement de l'application installée), la page de redirection `index.html` (texte nu sur fond blanc), et l'écran de boot sans logo. Maintenant : barre du navigateur et manifeste en bleu #1B5EA6, fond neutre #e8eaed (sombre si le système l'est), `index.html` redirige en JavaScript depuis un écran au logo Kayak, et le boot affiche le logo. **Limite** : sur iPhone, l'écran de lancement d'une application déjà ajoutée est mis en cache par iOS : la retirer puis la rajouter.

## [4.145.1] — 2026-11-09 · icône de l'application : le logo « Production Sept-Fons · Kayak industriel » · Claude

Benjamin : « l'app installée sur PC garde le logo SPK ; remplace-le par le logo Kayak, idem pour l'icône PWA iPhone ». `icons/icon-192.png`, `icon-512.png`, `icon-512-maskable.png` (80 % de zone sûre sur fond bleu) et les trois icônes embarquées dans `bilan_economique.html` (favicon 32/192, `apple-touch-icon` 180) viennent du logo déposé à la racine (coins blancs rognés). Cache du service worker v7 → v8 pour que les postes renouvellent l'icône. **Limite** : une application déjà installée garde souvent son ancienne icône (Chrome la rafraîchit seul sous quelques jours ; sur iPhone il faut retirer l'icône de l'écran d'accueil puis refaire « Sur l'écran d'accueil »).

## [4.145.0] — 2026-11-09 · garde-fou contre les suppressions et vidages en masse (incident de synchro) · Claude

**Incident** : le 09/11 à 06:50 UTC, l'iPhone de Benjamin (mémoire pleine, état local vide mais état de synchro « connu ») a envoyé en quelques
secondes 82 suppressions et plusieurs réglages remplacés par des listes vides ; l'arbre partagé a été remplacé par celui du jeu d'exemple (3
scénarios). **Rien n'est perdu** : l'historique serveur (10 révisions par enregistrement) a permis de tout restaurer (97 enregistrements, 80
scénarios, arbre d'origine rev 1 de 35 019 octets, réglages, backlog, plan) ; sauvegardes `sync_secours_20261109`, `sync_secours_hist_20261109`,
`sync_secours_orphelins_20261109`. **Serveur** (migration `20261109_garde_suppression.sql`, appliquée) : `sync_push` refuse l'envoi ENTIER s'il
contient plus de 5 suppressions ou plus de 3 enregistrements remplis réécrits à vide. **Appli** (`syGardeEnvoi`, appelée par `syPousser`, point de
passage unique) : (1) un appareil qui ne porte que le jeu d'exemple n'envoie JAMAIS rien ; (2) mêmes plafonds que le serveur, et en cas de refus
tout l'envoi est annulé (l'arbre et les scénarios sont liés) et re-tiré du cloud ; message « protection : … non envoyé, restauré depuis le cloud ».
Supprimer plus de 5 scénarios d'un coup se fait donc en plusieurs fois. 751 tests | 0 échec + porte lot 4.145 ; `outils/e2e_sync.py` 31 contrôles (+5 :
8 suppressions refusées, cloud intact, scénarios retrouvés, rien en attente, suppression ordinaire toujours acceptée). **À faire côté appareils** :
recharger l'outil (ne pas synchroniser avec une version antérieure à 4.145 : elle n'a pas la garde client, seule la garde serveur la protège).

## [4.144.0] — 2026-11-09 · synchro iPhone fiable ; compte rendu de visite · Claude

Benjamin : « la synchro sur iPhone ne fonctionne pas, ça mentionne connecté mais aucune donnée n'est dans l'outil ; je ne trouve pas le
bouton pour générer un rapport d'essai ; je voulais vérifier la suggestion de Matis du 23/09 (photos et légendes) ; dans le dossier de
visite, un champ texte déployable avec un récap écrit de la visite ». **Diagnostic synchro** : le cloud contient bien les données (97
enregistrements, espace `prod`, déposés par Benjamin à 07:52) ; l'iPhone, dont la mémoire était pleine, n'arrivait pas à ENREGISTRER l'état
reçu alors que l'état de synchro (petit) l'était : il se croyait synchronisé (curseur avancé, enregistrements « connus ») sans avoir rien en
local. **Correctifs** : `syAppliquerEtat` lève « mémoire pleine : l'état reçu n'a pas pu être enregistré » si `storageOk` est faux (au lieu de
poursuivre), l'adoption et la fusion du premier contact restaurent l'état de synchro en cas d'échec, la pastille dit « ☁ mémoire pleine », et un
appareil « synchronisé » dont le suivi n'est que le jeu d'exemple repart d'un premier contact propre (test de bout en bout : état local effacé,
état de synchro gardé → il récupère tout seul les 5 essais, rien renvoyé au cloud). **Rapport d'essai** : le bouton existe (`.essai-rapport`) mais
il est dans « ⋯ Plus » depuis le mode « l'essentiel par défaut » (4.135) : essai ouvert → ⋯ Plus → « Rapport de l'essai ». **Suggestion du 23/09
(photos et légendes dans le rapport d'essai)** : déjà faite depuis la v4.24 (`photosPourRapport` aplatit les photos avec leurs annotations,
`photosRapportHTML` les rend avec `<figcaption>`) ; vérifié ce jour ; son statut « nouveau » dans le backlog n'avait jamais été mis à jour.
**Dossier de visite** : bloc déployable « ✍ Compte rendu de la visite » (réalisé / observations / à faire pour la suite), un compte rendu par date
(sélecteur + boutons des visites précédentes), enregistrement automatique (les trois rubriques ensemble à chaque pause, et à la sortie d'un
champ : un bug de frappe rapide, trouvé au test, perdait la rubrique précédente), bouton « Copier le compte rendu » pour un e-mail ; rangé dans
`planReglages.visites[date]` donc partagé par la synchro et sauvegardé sans nouvelle clé. 751 tests | 0 échec (+5) + porte lot 4.144 ; `outils/e2e_sync.py`
26 contrôles (+2 : l'appareil qui a perdu ses données se répare seul ; la comparaison des arbres ignore la forme des pièces jointes). **Non fait** :
les comptes rendus de visite ne sont pas dans l'export JSON (qui n'embarque pas les réglages du Plan non plus).

## [4.143.0] — 2026-11-09 · iPhone « mémoire pleine » : les pièces jointes quittent le stockage du suivi ; écran iPhone désencombré · Claude

Benjamin : « le navigateur de mon iPhone me dit que la mémoire est pleine ; l'affichage iPhone est plutôt encombré ». **Cause** :
le suivi vit dans le localStorage (~5 Mo pour TOUT, et Safari le compte plus durement), or près de 3 Mo sur 3,7 étaient des plans
d'outils joints en base64, et `…_history` gardait jusqu'à 5 copies complètes (jusqu'à 10 Mo mesurés) + `…_backup`. **Correctif** :
(1) `pjStocker` range une pièce (plan d'outil, fiche outil) dans IndexedDB (`spk_pj`) adressée par son empreinte et ne la remplace dans
le suivi par la référence `§pj§<empreinte>` qu'APRÈS relecture confirmée ; (2) `pjMigrer` fait ce rangement pour l'existant au
démarrage et avant toute synchro (historique et sauvegarde locaux purgés ensuite : ils portaient les pièces en entier) ;
(3) `ouvrirPieceJointe` résout la référence : appareil, sinon `sync_blob_get` (puis mise en cache), sinon message clair ; (4) l'export
JSON remet les pièces dans le fichier (`pjInlinerArbre`) ; (5) synchro : les références `§pj§` voyagent telles quelles, leurs pièces
sont envoyées une seule fois (`sync_blob_put`), et les anciens enregistrements en `§blob§` sont convertis à la réception
(`syPjNormaliser`) : un iPhone neuf n'inflate plus rien ; (6) historique local limité à 2 copies sur écran tactile ; (7) nouvelles
pièces : plafond 8 Mo (IndexedDB) au lieu de 500 ko. **Mesuré sur l'export de Matis** (5,05 Mo en fichier) : stockage local
**772 Ko**, historique 0, 10 pièces en référence, la première retrouvée (282 Ko), 10 pièces réinjectées à l'export. **iPhone** :
bandeau « Base 2026/2027 en place » masqué ≤ 480 px (176 → 0 px), bandeau « Reprendre » compact (171 → 118 px) et sans le texte
répété « aucun prélèvement · aucun prélèvement » (bug : la raison doublait le dernier prélèvement), en-tête et fil d'Ariane resserrés ;
aucun débordement. 746 tests | 0 échec (+3) + porte lot 4.143. **Limite** : vérifié en émulation Chrome (IndexedDB réel), pas sur un
iPhone. **Attention opérateur** : un appareil dont la mémoire est déjà pleine peut devoir vider les données du site (Réglages > Safari >
Avancé > Données de sites web) puis se reconnecter à la synchro ; ne le faire QU'après avoir vérifié que ses saisies sont dans le cloud.

## [4.142.0] — 2026-11-09 · plus de Pipeline commercial ; la synchro s'atteint en un clic · Claude

Benjamin : « le pipeline et "les essais qui font les commandes" sont 2 mentions qui décrédibilisent l'outil en le plaçant comme un
outil commercial — à enlever ». Retirés : l'entrée **Pipeline** du menu Outils (et son libellé « potentiel €/an, statut, prochaine
action — pour toi seul »), l'écran et son titre « Pipeline — les essais qui font les commandes », la ligne correspondante des
Nouveautés 4.136 et le mot dans la description du mode présentation client. `pipelineLignes()` / `pipelineHTML()` restent dans le
code (tests, batterie anti-injection) mais ne sont plus atteignables depuis l'écran. **Non touchés, à décider** : « Bilan client
(PDF) », « Plan de conversion », « Catalogue », « Dossier de visite », « Mode présentation client » et les €/an de la Réponse,
qui relèvent du même registre. Synchro : Benjamin ne la trouvait pas — elle était tout en bas du panneau Options, lui-même dans
••• → Gérer, derrière une infobulle trompeuse (« Activer les modules de calcul complémentaires »). Ajouts : bouton **Synchro** dans
••• → Gérer, pastille **☁ Se connecter** toujours visible en bas de page (elle était cachée tant qu'on n'était pas connecté),
`ouvrirSynchro()` qui ouvre Options directement sur la section, infobulle d'Options corrigée. 743 tests | 0 échec + porte lot 4.142.

## [4.141.1] — 2026-11-08 · le suivi partagé migre sur son projet Supabase dédié · Claude

Benjamin : « j'ai déjà ce projet supabase : cxjfyaorkkxemjnollnj » (`suivi-septfons`, réveillé depuis l'état INACTIVE ; vide :
tables `etat` / `etat_historique` sans ligne, dossier `photos`, deux comptes CONFIRMÉS depuis le 22/09 — Benjamin et Matis). Mieux
que le projet partagé avec Fellow : pas de mélange avec une application aux accès ouverts (`reports`, `activity_log`, `get_app_key`),
quota séparé, contrôle complet. Fait : migration `suivi_sync_v2` rejouée sur ce projet (mêmes objets), **les deux comptes existants
rattachés d'office à l'équipe** (insertion directe dans `suivi_membres`, aucun mot de passe en jeu ; le code d'équipe reste pour de
nouveaux comptes), anciennes règles `etat_membres` / `etat_histo_membres` / `photos_membres` (« tout compte connecté ») remplacées
par l'appartenance à l'équipe. Contrôlé en SQL (membre : statut, envoi, conflit, lecture ; intrus : refusé, rien de lisible, mauvais
code refusé) et depuis l'extérieur (anonymes refusés, tables vides). L'outil pointe sur ce projet (`CLOUD_URL`, clé anon publique).
Rien n'avait été synchronisé sur l'ancien projet (aucun compte connecté) : aucune donnée à reprendre ; ses objets `sync_*` y restent
inutilisés. Reste : activer « leaked password protection » dans Supabase Auth (réglage du tableau de bord), et un mécanisme contre la
mise en pause du plan gratuit après inactivité (cause de la disparition d'octobre). 743 tests | 0 échec.

## [4.141.0] — 2026-11-08 · synchro v2 : par enregistrement, fusion à trois voies, hors ligne, équipe par code · Claude

Besoin de Benjamin : tablette et iPhone en atelier pour relever et créer des scénarios en direct → il faut que les appareils
se partagent le suivi. L'ancienne synchro (v4.8) déposait TOUT le suivi (3 à 4 Mo) dans une ligne à chaque saisie (cause du
dépassement de quota d'octobre), s'écrasait entre appareils, était vide depuis le 15/10, et son accès reposait sur « tout compte
connecté » alors que l'inscription est ouverte sur ce projet. **Remplacée.** (1) **Découpe** : `syDecouper` — un enregistrement par
scénario (`sc:<op>:<id>`), par extraction Marposs (`mx:…`, les relevés sortent du scénario), par réglage partagé (`k:<nom>`) et la
structure `tree` ; les pièces volumineuses (> 3 ko en `data:`) sortent du JSON, adressées par empreinte. Aller-retour exact vérifié
sur l'export d'audit (62 enregistrements) et sur l'export de Matis (90). Une saisie d'essai = 1 enregistrement ≈ 6,8 Ko au lieu
de 3,6 Mo. (2) **Concurrence optimiste** : chaque envoi porte la révision qu'il croit remplacer ; si l'autre appareil est passé
avant, **fusion à trois voies** (`syFusion` : base, local, distant ; objets clé par clé, listes à `id` élément par élément, aucune
perte sur « supprimé ici / modifié là-bas », conflit de valeur = local gagne et conflit consigné). Premier contact sans base : pour
un même essai, la date `modifieLe` la plus récente gagne en entier. (3) **Hors ligne d'abord** : le localStorage reste la copie de
travail ; la file d'attente (`syEtat.sales`, bases des enregistrements en attente) est persistée, calculée AVANT le réseau et visible
dans la pastille ; reprise au retour du réseau / à la mise au premier plan / toutes les 25 s tant que l'écran est visible. Un
écran n'est jamais redessiné sous une saisie en cours. (4) **Premier contact** jamais silencieux : cloud vide → proposition de
déposer (refusée si le poste n'a que le jeu d'exemple) ; poste neuf (exemple + lignes de base, aucun essai réel) → adoption ;
deux jeux de données → fusion avec export de secours, ou prendre le cloud. (5) **Serveur** (`supabase/migrations/20261108_suivi_sync_v2.sql`,
appliquée au projet `xlpfwvipdmgslwpbbfxs`, uniquement objets `suivi_*` / `sync_*`) : accès par **appartenance à l'équipe** (code
d'équipe haché, 8 essais/heure) ; aucune écriture directe, tout par fonctions `security definer` ; historique des 10 dernières
révisions ; **espaces** prod / dev / test par adresse (fin du « cloud débranché » du dev : le développement a son espace, la production
le sien). Les anciennes règles « tout compte connecté » de `etat`, `etat_historique` et du dossier `photos` sont resserrées aux membres.
Contrôlé : 11 cas SQL (non-membre refusé, code, force brute, conflit, curseur, espaces, suppression, pièces, accès direct aux tables
impossible, historique) dans une transaction annulée ; depuis l'extérieur, les 5 fonctions répondent 401 aux anonymes et les tables
sont vides. (6) **Interface** : Options → Synchro (créer un compte / se connecter / code d'équipe / état, file d'attente, conflits
fusionnés), pastille ☁. (7) **Tests** : +13 propriétés dans `runTests`, porte « cloud 4.141 » (12 points) et porte du lot, remplaçant
les portes de l'ancienne architecture (adresse de dev débranchée, tampon léger) ; `outils/e2e_sync.py` + `outils/serveur_factice_supabase.mjs` :
DEUX appareils (deux processus, chacun son stockage) exécutent le vrai code de l'application contre un serveur factice qui reproduit
la logique SQL — 24 contrôles (dépôt, adoption sans bruit, saisie unitaire, fusion de champs différents, conflit sur le même champ,
hors ligne puis reprise, ajout et suppression de scénario). **Limite honnête** : le trajet complet avec un VRAI compte Supabase n'a pas
été joué (inscription = geste de l'utilisateur) ; la logique serveur est éprouvée en SQL et celle du client contre un double fidèle.
**Constat à traiter** : `spk_suivi_optimisation_v1_history` (5 instantanés de tout le suivi) pèse jusqu'à 10 Mo localement — la vraie
charge du stockage, hors « Poids du suivi ». **Hors périmètre, à signaler** : sur ce projet partagé, `reports` et `activity_log` (autre
application) sont ouverts à `anon`, et `get_app_key()` est exécutable par tout compte connecté. Aucune fonction de calcul touchée.
743 tests | 0 échec + portes.

## [4.140.0] — 2026-11-08 · atelier mobile : variante en direct, création rapide, champs 16 px, conseil iOS · Claude

Besoin de Benjamin : tablette et iPhone en atelier pour les relevés et la création de scénarios en direct. Audit sur écran
tactile émulé (375 px, `pointer: coarse`) avec l'état d'audit rev425 : le mode Atelier existe et tient (stepper de pièce,
gros champs) ; trois défauts mesurés. (1) **Zoom Safari au focus** : 94 champs sur 155 faisaient moins de 16 px (12/13/14/15 px) ;
la coque monte à 16 px, après chaque rendu, les SEULS champs plus petits (les 61 champs plus grands et les 38-40 px de l'atelier
sont conservés ; aucun débordement : `scrollWidth` 375). Aussi `touch-action: manipulation` et `text-size-adjust`. (2) **Le rappel
« Base 2026/2027 en place »** (une fois par appareil — donc sur chaque nouvel iPhone/tablette) recouvrait l'écran de relevé : masqué
en mode atelier, comme le nouveau conseil iOS. (3) **Créer un scénario en direct** : « + Scénario » créait un scénario vide à
remplir de zéro, « Dupliquer » copie aussi les mesures. Nouveau `creerVariante(sc, nom)` : copie des outils et des conditions
(nouveaux identifiants d'outils et de logements), SANS essais ni journal de rebut, statut « essai », jamais la référence,
héritant des projets de l'original ; bouton « Variante » dans le menu « ⋯ » de la fiche. Sur écran tactile ou ≤ 820 px,
« + Scénario » ouvre `nouveauScenarioRapide()` : choix variante / vide (grandes zones tactiles) + nom prérempli qui suit le choix ;
sur grand écran souris le comportement d'avant est conservé (`ajouterScenarioVide`). (4) **Conseil iOS** : Safari efface le
stockage d'un site non ouvert pendant 7 jours (hors écran d'accueil) ; sur iPhone/iPad non installé, un rappel (tous les 14 jours,
« Compris ») explique « Partager ▸ Sur l'écran d'accueil », et `navigator.storage.persist()` est demandé. Vérifié (UA iPhone
simulé) : s'affiche sur Safari iOS, pas après « Compris », pas en écran d'accueil, pas sur Windows. Tests d'interaction : 27/27
(+4 : variante créée, sans essais, outils conservés, devient active) ; stockage inchangé. 730 tests | 0 échec + porte lot 4.140.
**Limites** : tout est vérifié sur émulation Chrome, pas sur un vrai iPhone (le zoom Safari et l'effacement à 7 jours reposent
sur le comportement documenté de WebKit). **Non résolu, et c'est le point bloquant du besoin « live »** : les données vivent dans
le navigateur de CHAQUE appareil ; ce qu'on relève sur l'iPhone n'arrive pas sur le PC sans synchronisation. Le cloud actuel
(une ligne `etat` = tout le JSON, dernière écriture gagnante) est vide depuis le 15/10 et ne tiendrait pas : 3,7 Mo poussés à chaque
saisie (cause du dépassement de quota d'octobre) et deux appareils qui écrivent s'écrasent. `dev` et PROD non touchées (PROD 4.138.0).

## [4.139.0] — 2026-11-07 · fondations : mode standard, repères, rail, noms accessibles, signalement, tests d'interaction · Claude

Revue de l'outil en PROD (Chrome, 4.138.0) à la demande de Benjamin (« mon but : une app parfaite »). (1) **Mode standard** :
la page n'avait ni `<!doctype>` ni `<html>` (`compatMode` = `BackCompat`, mode quirks) ni `lang` ; ajoutés (`<!doctype html>`,
`<html lang="fr">`), repères `role="main"` (`.wrap`) et `role="banner"` (`.hd`), rail `role="navigation"`. Le passage change
le comportement des tableaux (ils n'héritaient ni de la taille ni de l'interligne) : `table{ font-size:16px; line-height:normal; }`
fige l'ancien comportement. **Mesuré, avant/après, sur 7 écrans × 3 largeurs (1440 / 820 / 390) avec l'état d'audit rev425 :
0 position ou largeur horizontale modifiée ; 9 px au plus en hauteur (lignes en mode quirks) ; Synthèse strictement identique.**
(2) **Rail sur fenêtre basse** : à 495 px de haut, « Données locales / version » recouvrait « Outils » (la zone de navigation
rétrécissait, débordement visible) ; elle défile maintenant, le pied ne rétrécit plus et disparaît sous 560 px. (3) **Noms
accessibles** (coque) : passe différée sur chaque rendu qui nomme les commandes sans nom — règles connues, sinon en-tête de
colonne + 1re cellule de la ligne, sinon nom du champ ; 75 commandes sans nom en PROD → 3 boutons restent (icônes), 50 noms
ajoutés sur l'écran mesuré. (4) **Journal technique + Signaler un problème** : `journalTech` (40 derniers événements : erreurs,
promesses rejetées, échecs de chargement/sauvegarde, NOMS des champs touchés, jamais les valeurs), déclaré avant `loadAll`
(anti-TDZ) ; Options → Support → fichier `signalement_AAAA-MMJJ-HHMM.json` (version, navigateur, écran, taille du suivi,
compteurs, temps d'un rendu complet, journal) — 1,9 ko sur l'export de Matis, vérifié sans valeur ni nom d'essai. Rien
n'est envoyé. (5) **Tests d'interaction** `testsInteraction()` (livrée, `#tests-ui` ou console) : tape dans les vrais champs
sur une COPIE des scénarios, `saveData` neutralisé (stockage inchangé, vérifié) ; 23 contrôles : valeur enregistrée, tuile
ouverte, aucune erreur JS. Verts sur l'état d'audit ET sur l'export de Matis (3,7 Mo). Contrôle négatif : avec l'ancien bug
Jour/Début/Fin réinjecté, 4 contrôles échouent. **Non reproduit, toujours** : la tuile d'essai qui se ferme (aucune des 23
saisies ne la ferme, même sur les données de Matis). Retrait : mon constat « 112 cibles tactiles < 44 px » était faux
(test à la souris ; la coque a déjà `@media (pointer: coarse)` à 44 px). Non fait : titres h1/h2 (2 h1, 0 h2), 3 boutons-icônes
sans nom, noms de cellules de paramètres tirés du nom de champ (sans accents). Aucune fonction de calcul touchée. 730 tests |
0 échec + porte lot 4.139. `dev` et PROD non touchées (PROD 4.138.0).

## [4.138.1] — 2026-11-07 · l'outil sans marque : plus aucun nom ni logo SPK / CeramTec · Claude

Demande de Benjamin : « enlève toute mention SPK ou CeramTec ». **Périmètre retenu : tout ce qui se voit ou part chez un
destinataire** — interface (marque du rail : « Suivi »), titres d'onglet et de page, rapports d'essai / de validation /
bilan client (logo retiré, « Interlocuteur CeramTec » → « Interlocuteur outillage », pied « outil de suivi OP10 »), exports
(JSON `outil`, CSV du Plan), manifeste de l'application installée, favicons et icônes (remplacés par une icône neutre
générée), CSS (`content:`), historique des Nouveautés, commentaires du code livré. Le vocabulaire métier perd la marque :
« cible SPK » → « cible », « durée de vie SPK » → « durée de vie cible », « prix SPK » → « prix cible ». `LOGO_SPK_SRC`
→ `LOGO_RAPPORT_SRC` (vide : plus de logo sur les rapports). **Volontairement PAS touchés** (invisibles, mais les renommer
casserait des données ou l'installation) : clés de stockage `spk_suivi_optimisation_v1…` (données de Matis), classes CSS et
fichiers `spk-app.css` / `spk-shell.js`, cache du service worker, `id` du manifeste, `planReglages.relSpk` (champ stocké) ;
à traiter dans un lot de migration si l'on veut une base de code entièrement neutre. L'import accepte toujours les anciens
fichiers (aucune vérification du champ `outil`). Porte « lot 4.138.1 » : échoue si un mot isolé SPK / CeramTec revient dans
les six fichiers livrés (testée sur un texte contaminé : 3/3, point final compris). 730 tests | 0 échec. `dev` et PROD non
touchées (PROD 4.138.0). Repo : README, PDF du mode d'emploi, AGENTS et documents de travail non modifiés.

## [4.138.0] — 2026-11-05 · Marposs 3 : le défaut suivi, deux bornes, courbes avec moyennes · Claude

Retour de Matis (mail du 04/11 + backlog des 02 et 03/11, export rev434). (1) **Catalogue de défauts** :
`marpossCatalogue()` — battement et VE (specs usine, inchangées) + défauts personnalisés (libellé, min, max) saisis
dans Options → « Défauts suivis à la Marposs ». Rangés DANS `specsUsine` (`defauts`) : ils voyagent avec l'export, le
cloud, la restauration et l'import sans nouvelle clé ; `normaliserSpecsUsine` les valide (id « battement »/« ve »
réservés). (2) **Extraction** : champ `defaut` (menu, défaut « battement »), `tol` (max) et nouveau `tolMin`
surchargent le catalogue ; `marpossBornes()`, `marpossOk()` (conformité à deux bornes) alimentent OUI/NON, stats
(hors tolérance essai / reste de la journée), points rouges, rapport. Libellés du tableau, du graphique et du rapport
suivent le défaut. (3) **Graphique** : échelle étendue sous zéro pour un défaut signé, ligne du zéro, une ou deux lignes
de tolérance, trait gris = moyenne de la journée, trait bleu = moyenne de l'essai sur la fenêtre. (4) **Relecture des
anciennes lignes** : un collage d'avant la 4.137 avait gardé `26/08/26 00/00/21` dans l'heure (illisible : ni graphe ni
moyenne d'essai) — `normalizeScenario` sépare la date et l'heure (silencieux, une ligne déjà propre n'est pas touchée).
Aucune fonction de calcul touchée. +23 tests (730/0) + porte lot 4.138. **Non fait, volontairement** : le stockage compact
des relevés (alerte « Poids du suivi » à 3,53 Mo sur ~5 Mo) touche sauvegarde, export, fusion et cloud : lot à part ;
la tuile d'essai qui se fermerait (non reproduite, en attente du navigateur et du champ exacts) ; la base volumes/coûts
de rebut (suggestion du 02/11). `dev` et PROD non touchées (PROD 4.137.0).

## [4.137.0] — 2026-11-04 · Marposs : la date, minuit, la tolérance Marposs, le CSV · Claude

Suggestions de Matis du 02/09 (format de date `JJ/MM/AA HH:MM:SS`) et du 07/09 (tolérance des pièces
mesurées ≠ tolérance Marposs), encore au statut « nouveau » dans le backlog de la PROD. (1) `parseMarpossPaste`
garde la date (`AAAA-MM-JJ`) et l'heure avec secondes ; formats lus : JJ/MM/AA ou AAAA, `/` `.` `-`, ISO, numéro de série
Excel, date et heure en deux colonnes, séparateurs tabulation / `;` / blancs ; sans date, le comportement d'avant
(heure seule, retour en arrière > 6 h = minuit). Les pièces sont triées chronologiquement. (2) Fenêtre d'essai
`marpossFenetre` : début > fin = à cheval sur minuit ; avec des dates, jour de l'extraction ou, à défaut, la date qui
contient le plus de pièces. (3) `marpossTol` : champ « Tolérance Marposs » par extraction, vide = spéc. usine
(`specsUsine.battement`, 0,04) — plus la tolérance d'essai (0,12) qui rendait tout « OUI ». **Changement de comportement
pour les extractions existantes** : leur conformité se juge désormais sur 0,04 tant que le champ est vide. (4) Import
d'un fichier CSV/texte (bouton + glisser-déposer) ; un .xlsx est refusé avec la marche à suivre. (5) KPI : écart essai −
journée, part hors tolérance pendant l'essai et le reste de la journée (aussi dans le rapport d'essai). (6) Bug corrigé
(préexistant) : Jour / Début / Fin d'une extraction ne s'enregistraient pas (l'essai était cherché via un attribut
absent). Aucune fonction de calcul touchée. +27 tests (707/0) + porte lot 4.137. Format des données : champ `date` et
`tol` optionnels ; un ancien fichier se relit sans rien changer. `dev` et PROD non touchées (PROD 4.129.1).

## [4.136.0] — 2026-11-01 · vendre : €/an et trois axes, démultiplication, pipeline, bilan client, présentation client · Claude

Demande de Benjamin après l'avis « responsable méthodes ». (1) Réponse : €/an d'outillage en tête quand le volume est connu (le % dit « sur le coût outil »), puis troisGains() — outil / cycle (h/an, € si coût machine) / rebut — lus dans bilanAnnuel(), jamais sommés, null = non chiffré (jamais 0). (2) demultiplication() : même pièce (même référence + même code OP, autre ligne) ou même plaquette d'origine (MABEC de la base dans la prod d'une autre OP) ; estimation = même % de gain outil × coût outil de là-bas × son volume, étiquetée ESTIMATION. (3) pipelineLignes()/pipelineHTML() sur cartePostes() : potentiel, acté, essais conformes, dernier essai, prochaine action (prochaineEtapePoste) — écran #spkPipelinePanel, menu Outils. (4) bilanClientHTML()/imprimerBilanClient() : une page par ligne travaillée, avant/après, preuves, gain figé (dernière livraison du poste), prochaine étape, aucune donnée commerciale ; entré dans la batterie anti-injection. (5) Mode présentation client (coque, session seulement) : verrou existant + data-commercial/prix/menus masqués ; Quitter restaure l'état du verrou. +7 tests (680/0) + porte lot 4.136. Contrôle 3 formats × clair/sombre × 32 actions : 0 erreur, 0 débord. Données d'exemple : leur OP n'a pas d'opCode (non normalisée) — la démultiplication dérive le code du nom ; pipeline/bilan restent vides sur l'exemple seul, vérifiés sur données injectées (+6,0 k€/an EMAG 1, +4,0 k€/an estimés EMAG 2).

## [4.135.0] — 2026-11-01 · l'essentiel par défaut, le reste à un clic · Claude

Benjamin : « toujours beaucoup beaucoup d'infos sur les écrans ». Mesuré (texte réellement visible, 1440 px) puis réduit : fiche 162 → 64 mots, Vue d'ensemble 426 → 159, essai ouvert 33 → 20 commandes, page Scénarios 335 → 213 mots. Mode « Essentiel » par défaut (body sans .spk-details) ; bouton « Détails ▾ » sur la ligne du fil d'Ariane, mémorisé (localStorage spk-details). Retirés en Essentiel : en-têtes de zone 1/2/3, eyebrow de la Réponse, « Ce que coûte la pièce » si une seule OP, pastille x/5 et étiquettes projet des cartes, tuile Verdict (répète la Réponse), phrases sous les chiffres (→ infobulle), boutons secondaires d'un essai (→ « ⋯ Plus »), compteurs vides et outils du pied de la Vue d'ensemble, table des opérations (→ lien). Toujours : menu « ⋯ » de la fiche (définir réf., dupliquer, supprimer) ; précisions durée de vie / €/arête / cycle dans l'onglet Composition ; menu « Outils » dans le rail (Carte atelier, Livraisons, Campagne, Tableau, Vue CPP, Catalogue, Plan de conversion, Dossier de visite). Simulateur de prix retiré de l'interface (décision Benjamin ; fonctions conservées, la promesse UI reste vraie). 673/0 + porte lot 4.135 ; contrôle 3 formats × clair/sombre × 23 actions : 0 erreur, 0 débord.

## [4.134.0] — 2026-11-01 · la Vue d'ensemble parle de l'usine, le téléphone se parcourt au pouce · Claude

Vue d'ensemble : une phrase d'état calculée (accueilPhraseHTML) remplace la description de l'écran ; « à surveiller · n/N actives » et « Écran creux » retirés de l'AFFICHAGE (calcul et tests A2 conservés) ; indicateur sans valeur = tuile grise (bd-vide). Fiche : ‹ n / N › précédent/suivant + glisser horizontal (tactile) sur l'en-tête et les chiffres. Rappel « Base 2026/2027 » en toast bas d'écran jusqu'à « Compris ». Mode tactile renommé « mode gants » (titre/aria du bouton). Vérification finale : 1440/1024/390 × clair/sombre × 17 actions (Vue, Synthèse, Réel vs budget, cartes, 3 onglets, essai ouvert, verrou, gants, menus) : 0 erreur, 0 débord, verrouillé = 0 bouton d'ajout, tâche longue max 132 ms. 673/0 + portes 4.132.2 / 4.133 / 4.134. Non vu : vrai téléphone/tablette.

## [4.133.0] — 2026-11-01 · la fiche se lit par onglet, les chiffres sur fond blanc · Claude

Fiche du scénario en trois onglets (Essais par défaut, Composition, Suivi = tendance + rebut) — 2 400 px empilés avant ; un défilement programmé ou un focus vers un onglet masqué l'ouvre d'abord ; impression inchangée (tout visible). Critères de jugement repliés derrière un résumé (ouverts d'office sans essai). « Ce que coûte la pièce » entre dans la carte Réponse. Bandeau de chiffres de la fiche en tuiles blanches (variables de remplissage redéfinies localement, thème sombre vérifié). Échelle de texte 11/12/13/15/19/26/48 (rien sous 11 px hors atelier). Un seul chevron ; carte ouverte bleu clair ; « + Scénario » en contour ; nom de scénario coupé à 34 car. avec « … ». Tout côté coque sauf 2 retouches du monolithe (placeholder déjà en 4.132.2, coupe du nom). 673/0 + porte lot 4.133 ; rendu 1440/390, atelier, sombre.

## [4.132.2] — 2026-11-01 · les bugs du check complet · Claude

Audit complet du 01/11 (Benjamin : « fais un check complet… »). Corrigé : téléphone, la barre d'onglets du bas passait sous les écrans plein écran (on ne naviguait plus qu'avec Retour) ; ouvrir une carte de scénario défile jusqu'à sa fiche ; la Synthèse remplace la zone de travail (et « Retour » ne recouvre plus le bandeau) ; champ temps de cycle en vraie case ; fil d'Ariane centré en mode atelier ; apostrophe « d'abord ». Le filigrane « E1 » est le repère DEV (absent en PROD) : gardé. 673/0 + porte lot 4.132.2 ; rendu 1440/390 normal et atelier.

## [4.132.1] — 2026-11-01 · Menus déroulants lisibles · Claude

Benjamin : « pas de contraste des textes dans les menus déroulants, blanc sur blanc illisible ».
Cause : mes règles « bouton blanc sur bleu » du bandeau s'appliquaient aussi aux boutons à
l'intérieur des menus (Transmettre, •••). Corrigé : sélecteurs limités aux boutons de la bande ;
menus en fond blanc / texte #1a1a1a / survol bleu clair ; « ? » ouvert garde son contraste.
Contrôle : 0 texte sous 4,5:1 dans Transmettre, ••• et l'aide (mesuré sur le rendu).

## [4.132.0] — 2026-11-01 · Une seule bande en tête, menu rangé (base 4.129.1) · Claude

Benjamin : « c'est moche, on repart de la version en prod comme référence (barre latérale, couleurs) ».
Branche `ux-rail`, base = coque 4.129.1 (rail bleu) + monolithe 4.131 (carte Réponse).

### Modifié
- **Plus de barre fixe** (4.130/4.131.1 abandonnées côté coque). Le rail bleu revient (bureau),
  icônes en tablette, barre d'onglets en bas sur téléphone.
- **Une bande en tête** : le bandeau bleu porte les actions (+ Scénario en blanc = le principal,
  recherche, Transmettre, mode, verrou, •••, aide). Fil d'Ariane sur **une ligne** avec
  « + Créer un projet » à droite. « Réponse » démarre à ~240 px (570 avant) ; téléphone : gain à 360 px.
- **Menu rangé** : « Scénarios » (écran de travail) devient une destination ; le classeur Matis est
  dans un groupe « Contrôle » et s'appelle « Réel vs budget » (ids inchangés).
- Reprend de 4.131 : police Open Sans (plus de chasse fixe), carte Réponse, cases atelier.
- Portes de test : 4.130 / 4.130.1 / 4.131.1 (barre fixe) remplacées par « lot 4.132 ».

## [4.131.1] — 2026-11-01 · Barre fixe compacte · Claude

Benjamin : « la barre fixe en haut est beaucoup trop grosse et cache trop le tableau de bord ».
Mesuré : 105 px (PC) et 95 px (téléphone) avant le contenu.

### Modifié
- Barre : 83 px (PC), 81 px (téléphone), 132 px (tablette, fil d'Ariane sur sa ligne).
- La rangée marine (titre + actions) **se replie quand on descend** dans un écran (il reste
  onglets + fil : 43 px) et **revient dès qu'on remonte** ou qu'on touche à la barre
  (hystérésis, gel 350 ms). Les écrans plein écran suivent via `--spk-head-h`.
- Mode atelier inchangé : cibles tactiles 44 px conservées. Coque seule (spk-app.css,
  spk-shell.js) ; aucun calcul touché.

## [4.131.0] — 2026-11-01 · La réponse d'abord, l'outil à l'aise sur tablette et téléphone · Claude

Benjamin : « de plus en plus moche » — il manquait la lecture en 3 secondes (où je suis,
ce que ça rapporte, quoi faire). Lot codé par Claude à la demande de Benjamin (carte blanche),
verrou pris dans VERROU.md.

### Ajouté — la carte « Réponse »
- **Le gain en grand** (−66,7 %), une phrase de verdict (« Scénario B est le moins cher »),
  le détail (0,0250 € au lieu de 0,0750 €, 1/5 essais conformes) et **un seul bouton** :
  « Continuer les essais » (ouvre le scénario et amène à l'ajout d'essai) ou « Ouvrir ce
  scénario » s'il est validé ; « + Scénario » s'il n'y a rien à comparer. Le sélecteur de base
  passe en petit, sous la carte. Elle ne fait que LIRE les fonctions de calcul existantes.
- Plus de « — € /pièce aujourd'hui » ni de barre de route quand la cible n'est pas
  renseignée : une phrase grise.

### Changé — mode bureau par défaut, même sur écran tactile
- L'outil ne bascule plus seul en mode atelier sur tablette/téléphone (décision de Benjamin :
  l'écran d'un commercial n'est pas celui d'une machine). L'atelier se choisit, et le choix est
  mémorisé. La porte « lot 2 4.127 » garde désormais CE comportement.

### Corrigé — la coque (spk-app.css)
- **La police à chasse fixe** (IBM Plex Mono) revenait par la ligne 78 de la coque alors que le
  monolithe l'avait retirée en 4.127 : aspect « machine à écrire » partout. `--font-mono`
  repasse sur Open Sans (chiffres tabulaires).
- **Tablette** : l'en-tête ne déborde plus (icônes seules, onglets + « + Scénario » sur une
  ligne, fil d'Ariane sur la sienne). **Téléphone en atelier** : « ? » et « Transmettre »
  sortaient du cadre — cibles à 46 px, marque et voyant retirés. Cases à cocher de l'atelier :
  30 px au lieu de 56 px + bordure de 14 px. Icône d'aide recentrée (marge héritée du monolithe).
- « La base est l'option la plus chère — les autres économisent » : vert (bonne nouvelle), plus rouge.
- Titres de zone moins gourmands en hauteur.

### Vérifié
- 673 tests | 0 échec ; porte « lot 4.131 » (carte, rendu, branchement, plus de tiret euro, défaut
  bureau, Open Sans, couche ergonomie) ; rendu navigateur 1440 / 820 / 390 : 0 débord
  horizontal, 0 erreur console, tiret euro absent, bouton de la carte → scénario B ouvert.
- Non couvert : appareil tactile réel, thème sombre, mode atelier tablette (regardé seulement
  en émulation).

## [4.130.1] — 2026-10-30 · La hiérarchie devient visible, l'en-tête tient sur un téléphone · Hermes

Reprise du lot 4.130 après le retour d'analyse de Claude : « on est passé de
"tout est noir" à "tout est pareil" », et l'en-tête mobile faisait **343 px**.

### Corrigé — la hiérarchie des boutons est à nouveau visible
- **« + Scénario » redevient le principal bleu plein** de l'écran de travail.
  Le lot 4.130 l'avait passé en invitation pointillée (« écart anticipé ») :
  résultat mesuré, **0 bouton plein visible** à l'écran — tous en contour
  bleu identique. Mesuré maintenant : **exactement 1 principal visible**
  (1440 et 390).
- La coque lui donne la classe `primary` (ids et handlers inchangés) : la
  sémantique suit le rendu, et la mesure « un principal par écran » le voit.

### Corrigé — l'en-tête mobile : 343 px → 95 px
- **Cause trouvée** : un ancien bloc `@media ≤ 760px` posait le titre et les
  onglets sur leurs propres lignes (`flex: 1 1 100%`) — 7 rangées avant le
  contenu à 390 px, et « Verrouiller » coupé au bord droit.
- **Un seul bloc mobile** : r1 = 46 px, actions en **icônes seules**
  (« Transmettre » porte son texte en nœud direct : `font-size:0` le masque,
  les SVG restent) ; r2 = 46 px, onglets scrollables **sans wrap**, « +
  Scénario » compact. Sous 480 px, la marque s'efface au profit du titre de
  la référence.
- **Le mode atelier garde ses cibles de 56 px** : le compactage cède via
  `:not([data-mode="atelier"])`.

### Outilé — le contrôle visuel n'est plus une promesse
- `outils/mesure_41301.py` (Playwright) : captures + mesures à 1440 et 390 —
  débord horizontal, débord **interne** de la rangée 1 (le `scrollWidth` ne
  voit pas un flex fixed qui clippe ses enfants), nombre de primaires
  visibles, hauteur d'en-tête. Captures avant/après dans
  `outils/captures_41301/`.
- **Porte hors-suite « coque 4.130.1 »** (5 points, lecture des fichiers
  réels) : classe primary posée par le shell, style plein (pas pointillé),
  bloc mobile avec `nowrap`, libellés masqués, cession au mode atelier,
  absence de l'ancienne règle « titre sur sa propre ligne ».
- **Contre-regard** : 3 régressions injectées (classe retirée, pointillé
  restauré, wrap remis) → **toutes vues** → restauration, 673/0.

### Noté — ce qui reste au brief (non fait, annoncé)
- Le **lot 4.131** (chiffre de gain en tête, états vides illustrés) et le
  **lot 4.132** (finitions) ne sont pas touchés.
- Le filigrane reste en coin (dev) : l'analyse Claude jugeait l'état
  « mieux » ; le motif plein fond n'est pas fait.

## [4.130.0] — 2026-10-29 · Passe design 1/3 : boutons et en-tête · Z Code

Le lot 4.130 du brief design « conviviale » :

- **Fin des disques noirs à chevron.** Trois niveaux de bouton : un
  principal bleu plein par écran (les navigation et raccourcis passent en
  contour ou texte), secondaire contour bleu, tertiaire texte — le rouge
  reste réservé aux accents et aux actions destructives.
- **L'en-tête tient en deux rangées** : barre bleu marine (logo, titre de
  la référence, actions — recherche, transmettre, verrou, mode) puis
  navigation à onglets soulignés avec le fil d'Ariane intégré et « +
  Scénario » en invitation pointillée. Le filigrane de ligne quitte le
  fond du travail (code au coin, sur les adresses de développement
  seulement) et les chips « + Ra / + VE / + Autre critère » deviennent des
  invitations pointillées.

## [4.129.1] — 2026-10-29 · Atelier : tout interactif atteint 56 px · Z Code

- **Le mode atelier s'adresse aux doigts partout** : les cibles de 56 px ne
  sont plus réservées aux boutons — champs texte et nombre (tous), zones de
  texte, résumés dépliables, lignes d'opération des tuiles, et les cases à
  cocher portent une zone de clic de 56 px autour d'une case dessinée à
  28 px. La mesure d'atelier parcourt désormais les cinq écrans (saisie
  d'essai, vue d'ensemble, synthèse, Matis, Transmettre) et vérifie tout
  élément interactif : 653 mesurés, zéro sous 56 px.
- **La suite de tests interne (#tests) va jusqu'au bout au navigateur** :
  elle ne bloque plus sur `global`, une syntaxe réservée au harnais —
  663/663 à l'écran, la porte du chargement complet annonce honnêtement
  quand elle ne peut pas tourner ici.

## [4.129.0] — 2026-10-29 · LOT 5 : l'hygiène · Z Code

Les quatre points d'hygiène du brief :

- **Le fichier livré maigrit de ~15 %** (1 806 267 → 1 536 582 octets) :
  les ~3 550 lignes de tests internes ne voyagent plus jusqu'aux postes.
  Elles restent dans le monolithe versionné (le harnais y lit sa matière) ;
  l'étape de build qui les retire préserve la « botte secrete » (le masquage
  de la partie K de l'aide) qui vivait dans leur bloc, et le build refuse
  de livrer un fichier qui porterait encore la suite ou un style
  déséquilibré.
- **Le test de sécurité à l'import** rejoué à chaque livraison : un script
  hostile est injecté dans chaque champ texte d'un suivi importé par le
  vrai chemin, et aucun rendu ne doit l'exposer (échappement vérifié sur
  chaque `innerHTML` écrit).
- **La charnière des pièces détachées accepte tout nombre** (`step="any"`
  + `inputmode="numeric"`) : un 1250 saisi ne passe plus `:invalid`.
- **Le lint CSS s'applique aussi au fichier livré** (porte étendue au
  `dist/`, contrôle rejoué à chaque build).

## [4.128.0] — 2026-10-28 · Le chiffre de tête est le gain d'outillage · Z Code

Le LOT 3 du brief complémentaire (décisions Benjamin validées) :

- **Le chiffre de tête = le gain d'outillage** (plaquettes + pièces
  détachées). Le **temps machine** et le **rebut** sont des axes séparés,
  jamais sommés — `coutsDetail` expose `cumul` (la somme complète) mais il
  n'apparaît que sur demande explicite, libellé « cumul des deux axes ».
  Machine et rebut inactifs (défaut) : les chiffres que Matis a déjà vus ne
  bougent pas (test de non-régression).
- **Le gain porte son étiquette** : « objectif, non mesuré » à la charnière
  visée ; **« mesuré (min, N essais) »** dès qu'une vraie fin de vie est
  observée — le gain mesuré est calculé à la charnière réelle minimale,
  substituée logement par logement. La fourchette visée / moyenne /
  minimum est calculée.
- **`charniereReelle`** expose min / N / fins réelles / « ≥ » ; la moyenne
  ne s'affiche qu'à partir de **5 vraies fins de vie** (les essais arrêtés
  à la visée sont des bornes inférieures, pas des fins de vie).
- **La polarité des heures parle** : « −X h/an (plus rapide) » / « +X h/an
  (plus lent) » — dans le détail annuel, la tuile et les A4.
- **Le conditionnement et la casse** : `plaquettesParAn` accepte deux
  paramètres optionnels (boîte de N, arrondi au supérieur ; taux de casse
  %) — vides = inchangé.
- **Le rebut nomme son échantillon** : le N (nombre de pièces du journal)
  voyage avec le taux.
- **La fusion nomme le conflit d'horloge** : deux versions d'un essai
  modifiées à moins de 10 minutes d'écart ne sont pas arbitrées en silence
  — la version locale est conservée, le conflit est signalé nommément.

**Vérifié** : 667 tests | 0 échec (les recalages documentés : le total =
outillage, le seuil de bascule sur l'axe outillage, le non-réparti du
verdict par outil dit la productivité machine non portée, le détail annuel
suit le nouveau libellé) + les tests des nouveaux points (fourchette avec
la physique du mesuré plus faible, conditionnement à l'arithmétique exacte,
conflit d'horloge). Machine inactive : les chiffres de l'exemple sont
identiques (test de non-régression).

## [4.127.0] — 2026-10-28 · Le mode atelier · Z Code

Le LOT 2 du brief complémentaire : un bouton **⚒ Atelier** de la barre
bascule l'outil en mode machine — et le mode bureau garde la charte
CeramTec inchangée.

- **Tokens de lecture** dans `:root` (bureau = valeurs actuelles) et
  surcharge `html[data-mode="atelier"]` : texte ≥ 16 px, libellés ≥ 14 px,
  valeurs ≥ 20 px, **cibles tactiles ≥ 56 px** (boutons, champs, lignes),
  boutons **pleins et bordés** (plus de ton sur ton), états en **pastilles
  remplies**, bordures d'UI ≥ 3:1 (#8a9099), **plus de verre** sur la barre.
- **Bascule mémorisée** (localStorage), défaut **automatique sur écran
  tactile** (`pointer:coarse`), bureau sinon.
- **IBM Plex Mono retiré** (3 @font-face, ~45 Ko) : Open Sans porte aussi
  les chiffres avec `font-variant-numeric: tabular-nums` ; les gabarits A4
  passent à Consolas (le repli prévu).
- **Écran de chargement** (div statique retiré au premier rendu) à la place
  du masquage du body, et le commentaire d'en-tête des polices corrigé.

**Découvert au tour** : le parseage des 30 blocs de style empilés du head a
**rejeté silencieusement** le bloc du mode atelier posé dedans (les règles
n'apparaissaient dans aucune feuille chargée) — le CSS du mode est donc
**injecté par JavaScript** (`poserCSS`, une feuille dédiée posée/vidée à
chaque bascule), indépendant du parseage. Critère du brief testé au rendu :
cibles ≥ 56 px et boutons pleins vérifiés en mode atelier ; résidu assumé :
quelques libellés restent entre 9 et 10 px hors des familles couvertes
(à compléter dans une itération).

## [4.126.0] — 2026-10-28 · La mise à jour ne pèse plus rien et ne coupe plus la saisie · Z Code

Le LOT 1 du brief complémentaire (priorité 1, risque prod). La vérification
de nouvelle version reposait sur le re-téléchargement de l'outil **complet**
(~1,8 Mo) toutes les **60 secondes** — ~0,9 Go par journée de 8 h et par
poste — et rechargeait **sans aucune garde** (perte possible de la dernière
saisie, boucle possible).

- **`version.json`** : le build publie quelques octets `{"v":"…"}` à côté du
  HTML (la version lue dans le source, jamais une constante à maintenir) ;
  la vérification fetch ce fichier au lieu du HTML.
- **Fréquence** : 10 minutes + au retour d'onglet (plus à 60 s).
- **Le reload est gardé** : il ne part que si **aucune saisie n'a le focus**,
  après une **sauvegarde flushée** (`saveData()`), et au plus **2 fois par
  version cible** (anti-boucle en sessionStorage). Sinon un **bandeau
  discret « Recharger »** non bloquant.
- **Le service worker sert version.json en réseau d'abord** — trouvé au test
  réel : le cache-first du « reste » cacherait le signal, la détection ne
  verrait jamais une nouvelle version.

**Vérifié** : 662 tests | 0 échec + porte « lot 1 4.126 » (fetch version.json,
plus de fetch du HTML, les 4 gardes, 10 min, build publie) ; contre-regard
(fetch du HTML réinjecté → porte) ; navigateur : le reload part seul à la
détection (constaté en direct), le bandeau s'affiche à l'anti-boucle épuisé ;
`dist/version.json` servi correctement.

## [4.125.1] — 2026-10-28 · Le mode Consultation verrouille de nouveau l'import · Z Code (mise en prod)

Régression vue par Benjamin sur la 4.125.0 : le mode « Consultation »
(écran partagé d'atelier) masquait l'import via `body.locked #importBtn` —
bouton supprimé au lot 4.125, et le **nouvel item du menu Transmettre
n'était pas dans la règle** : verrouillé, l'import restait possible.
Corrigé (`body.locked #importMenuBtn`), les règles orphelines du bouton
retirées, et le cas ajouté à la porte « lot 4.125 ». La tuile du scénario
affiché se resserre au passage.

**Vérifié au rendu** : verrouiller → l'item Importer du menu Transmettre
est `display:none` (comme + Scénario), bannière Consultation posée ; la
porte nomme la régression si le masquage est retiré.

## [4.125.0] — 2026-10-28 · Lot 2 de la revue : la navigation se resserre · Z Code

Le lot 4.125 du brief externe, feu vert de Benjamin (captures avant/après
de l'écran principal fournies) :

- **L'outil s'ouvre sur l'écran de travail.** La Vue d'ensemble ne se pose
  plus en plein écran au démarrage (la décision v4.62/Q11 est révisée par le
  brief validé) : elle s'ouvre au clic ou sur `#accueil`. Et son anneau de
  focus ne se pose plus sur « Postes » à l'ouverture (elle ne vole plus le
  focus).
- **La boussole « Je cherche… » quitte la fiche** (Ctrl+K reste).
- **Transmettre passe en fin de barre**, à côté de + Scénario, et y ajoute
  **« Importer un suivi »** dans son groupe « L'archive » — l'import et
  l'export au même endroit. Le bouton Importer de la barre et celui du pied
  de rail sont retirés.
- **La tuile ouverte se réduit à une ligne** (nom + ★) — le nom et le statut
  sont ceux de la fiche en dessous.
- **L'état vide ne pèse plus comme une donnée** : cible non renseignée,
  rien réalisé, rien possible → une **ligne grise** « Cible de coût non
  renseignée — la renseigner » au lieu du grand bandeau bleu. Au passage,
  `pieceCPPComplet` expose désormais `realise`/`reste` (calculés par la
  4.114 mais non renvoyés).

**Vérifié** : 662 tests | 0 échec + porte « lot 4.125 » ; contre-regards
(ouverture auto réinjectée → porte, tuile regonflée → porte ; le contre-regard
du déplacement de Transmettre a de fait eu lieu pendant le tour — un premier
déplacement raté a fait tomber la porte avec « Transmettre est encore AVANT
+ Scénario ») ; navigateur : ouverture sans aucun panel plein écran, ordre de
barre + Scénario → Transmettre, import au menu et ni en barre ni au rail,
ligne grise prouvée sur état réellement vide, profil nettoyé.

## [4.124.1] — 2026-10-28 · Réparation de mise en forme (revue de la 4.124.0) · Z Code

**La 4.124.0 était cassée, et aucun de mes tests ne l'a vu.** Mon patch du
bandeau de bienvenue avait remplacé la ligne `.reprise-bandeau{…}` en
laissant le sélecteur **ouvert sans ses déclarations** : le navigateur
engloutissait les règles suivantes, et une grande partie de la mise en forme
disparaissait — **sans aucune erreur JavaScript**. C'est la revue externe
qui l'a vu au rendu (1440 px et 390 px), réparé une ligne dans une copie
(`bilan_economique_v4.124_css-repare.html`), et vérifié que les P0 tiennent
sur la copie. Sa consigne est adoptée au protocole : **ne rien livrer sans
avoir regardé la capture de l'écran principal** — un contrôle de rendu
(bouton + Scénario stylé, bannière Consultation masquée, tuiles bordées)
rejoint le test de livraison.

- La réparation est adoptée telle quelle (diff mécanique : **une seule
  ligne**, la règle 4.123 restaurée ; le reste de ma source identique
  octet pour octet à la copie).
- **Le garde-fou structurel** : une porte du harnais vérifie désormais que
  **chaque bloc `<style>` a autant d'accolades ouvrantes que fermantes** —
  le mécanisme exact du bug (une accolade orpheline avalant la suite) fait
  échouer la livraison ; la règle `.reprise-bandeau` complète est aussi
  gardée par son nom. Contre-regard : la règle recassée exactement comme
  l'était la 4.124.0 → la porte nomme « 1061 accolades ouvrantes, 1060
  fermantes » et la règle perdue.

## [4.124.0] — 2026-10-28 · Les quatre P0 du brief de revue externe · Z Code

La revue externe (`chantier_zcode_suivi_optimisation.md`, transmise par
Benjamin) a validé les lots 4.120-4.123 mais relevé quatre défauts visibles —
tous corrigés ici, chacun vérifié mécaniquement avant correction :

- **P0-1 — un commentaire de code s'affichait en texte sur les tuiles**
  (`/* v4.121 acte II … */` resté dans un template literal). Retiré du
  template ; la règle du cahier est désormais **gardée** : une machine à
  états du harnais traverse le bloc des tuiles et signale tout commentaire
  qui vivrait dans un template (il se rendrait en texte).
- **P0-2 — la fenêtre « Bienvenue » bloquait encore le démarrage** (seule
  « Nouveautés » avait été coupée en 4.120). Elle devient un **bandeau non
  bloquant, fermable, affiché une seule fois** (clé conservée) — deux
  lignes : la base est en place + le geste de mise à jour.
- **P0-3 — le vert du bandeau de fiche était une position** :
  `.foot-cell:last-child` colorait « Temps de cycle » depuis que la
  validation est remontée au milieu. Le vert devient la **classe explicite
  `.is-ok`**, posée seulement quand le seuil de validation est atteint ; et
  les trois précisions (durée de vie, €/arête, temps de cycle) descendent
  dans une **ligne secondaire grise** — trois chiffres ouvrent la fiche
  (coût, validation, gain).
- **P0-4 — le rail contredisait la 4.122** : Atelier et Tableau restaient
  des entrées à côté de la Vue d'ensemble qui porte déjà ses onglets
  Lignes · Postes · Tableau. Les deux boutons sont **masqués** (display:none
  — les onglets les cliquent en interne, vérifié) : le rail reste
  Vue d'ensemble · Synthèse · Matis · + Scénario · Transmettre.

**Vérifié** : 662 tests | 0 échec + porte « P0 brief 4.124 » ; contre-regards
A/B/C/D (commentaire réinjecté → parseur, modale réinjectée → porte, vert
positionnel réinjecté → porte, masquage retiré → porte) ; navigateur :
`innerText` sans `/*`, bandeau non modal visible, rail à trois écrans, clic
onglet « Postes » → Atelier ouverte via le bouton masqué, profil nettoyé.
**Reste au fil (P1/P2 du brief)** : la boussole « Je cherche… » et son
« raconter / transmettre » ambigu, l'ordre du rail (Transmettre en fin),
les doublons de tuile ouverte, la sémantique des couleurs, le mobile 457 px,
l'aide périmée — en lots 4.125-4.127 selon le brief.

## [4.123.0] — 2026-10-28 · Acte III : un bouton « Transmettre », l'administration au menu ••• · Hermes

Fin du débroussaillage. **« Transmettre »** prend la tête de la barre : un menu
unique avec tout ce qui part vers Stellantis, la hiérarchie ou l'archive —
Rapport de validation et Générer le PDF (le scénario affiché), Exporter (.json)
et Export CSV (l'archive). Le menu ••• se recentre : Consulter (campagne, gestes,
recherche, nouveautés) puis Gérer (options, reset, photos, sauvegardes). Les ids
ne bougent pas — listeners et raccourcis intactes.

## [4.122.0] — 2026-10-28 · Acte II lot 2 : Accueil, Atelier et Tableau fusionnent en une « Vue d'ensemble » · Hermes

Le rail passe de trois entrées concurrentes à une seule : **Vue d'ensemble**.
Les trois écrans existent toujours (lignes, postes, tableau détaillé) ; la
bascule vit dans l'écran — une barre « Trois vues » sous l'en-tête de
l'accueil, et une porte « ◻ Vue d'ensemble » dans la carte atelier comme dans
le tableau. La coque suit : les trois surfaces appartiennent au même bouton
(`SURFACES_DU_BOUTON`), l'écran actif l'éclaire quel que soit l'onglet.
Raccourcis et liens profonds (tuile → carte, boussole) inchangés.

## [4.121.0] — 2026-10-28 · Acte II lot 1 : la fiche scénario en niveaux, une info un endroit · Hermes

Débroussaillage acte II (revue Claude validée par Benjamin). La fiche scénario
gagne des niveaux : la tuile ouverte redevient de la navigation (son nom reste,
ses chiffres répétés partent — la mini-fiche « dont plaquettes / temps cycle /
essais / rebut » est supprimée), le badge « En cours » de tête disparaît (le
statut select et la cellule validation disent déjà), le badge « x/y essais
conformes » du résumé d'essais part (la cellule Validation est l'unique
endroit). Les trois chiffres clés ouvrent la bande : verdict, coût/pièce (avec
son écart), validation — remontée juste après le coût. La configuration naît
repliée (l'utilisateur la déplie, le choix survit aux re-rendus —
`configReplies` devient `configOuverts`, sémantique inversée), et le suivi
rebut se replie en accordéon avec son résumé en tête. 662 tests | 0 échec.

## [4.120.0] — 2026-10-28 · Lot confort : ⤓ Imprimer réparé, plus de page fantôme, l'import au rail · Z Code

Trois retours de terrain de Benjamin (28/10), traités en un lot (les briques
4.114/4.115 d'Hermes restent en file) :

- **« Générer le PDF » refonctionne.** Le bouton « ⤓ Imprimer » ouvrait le
  panneau d'options puis… rien : le code lisait le logo dans l'en-tête
  (`.hd-left img`), **retiré au dé-branding du 22/10 (4.104)** — le
  `querySelector` rendait null, l'erreur jetait avant `window.print()`.
  Mort pendant 6 jours sans qu'on le voie. Le logo A4 embarqué
  (`LOGO_SPK_SRC`) est maintenant la source directe.
- **Plus de page fantôme au démarrage.** Le squelette statique se peignait
  pendant les 1-2 s de chargement du script (« on aperçoit l'ancienne page
  puis la nouvelle ») : le body est caché jusqu'au premier rendu, avec un
  filet de révélation à 5 s (une page invisible serait pire qu'une page en
  retard).
- **L'import au pied du rail.** Un bouton « ⤒ Importer » rejoint l'état des
  données en bas du rail de navigation — le même file picker que l'Importer
  de la barre d'outils (remplacer ou fusionner).

**Vérifié** : 662 tests | 0 échec (suite Hermes) + porte « lot UX 4.120 »
(contre-regards A/B/C tombés), parcours ⤓ Imprimer rejoué au navigateur avec
`window.print` neutralisé (logo posé, `window.print` atteint), bouton rail
visible en pied, `data-pret` posé au premier rendu, profil nettoyé.

## [4.119.0] — 2026-10-26, nuit · La Base Matis embarquée · Hermes

**La demande.** Benjamin : « nous avons toutes les données dans les fichiers de
Matis, volumes, prix, conso nominales — ces données doivent être dans l'outil
par défaut avec une option pour uploader des données à jour ».

**Le diagnostic qui l'a précédé.** L'écart simulateur/réel sur Z000 546 265
(15,8 k€ vs 159 k€) se décompose en trois causes : WEISSER 1-4 hors périmètre
(87 920 €, 55 %), volumes réels supérieurs aux volumes saisis (356x26 RPI :
6 781/sem suivis vs 2 864/sem implicites), DDV non tenue (suivis Matis :
+63 % EMAG, ×4,6 HESSAPP). Le total empilé du Pareto MAJ retombe exactement
sur 1 004 671 € — la base actée en octobre.

**Livré.** `const BASE_MATIS` embarquée (16 articles vérifiés au total €/an,
dont les décomptes par ligne de Z000 546 265, 513 527, 544 318…) + colonne
**Réel Matis** dans le tableau du simulateur (avec détail au survol) + note
explicative (théorique = périmètre modélisé ; réel = le site entier ;
l'écart est l'argument). Le re-upload d'un Pareto plus récent reste dans le
Plan et prend la main pour la lecture annuelle.

**Porte.** dernierLotGate étendu : BASE_MATIS, consoArticle, total Pareto,
colonne Réel Matis. 662/0 ×2, syntaxe 5/5.

## [4.118.0] — 2026-10-26, nuit · Retours de terrain sur la fiche outil · Benjamin → Hermes

Quatre retours de Benjamin, quatre réponses :
1. **Le vocabulaire du logement.** Les mentions D1/D2 dans le champ
   « Logement » sont en réalité le N° de correcteur — celui que remplissent
   les excels de Matis (suivi des consommations). Le champ s'appelle
   désormais **« Correcteur (D1, D2…) »**, avec le titre explicite. Le
   modèle ne bouge pas (le champ `nom` du logement), seul le libellé dit
   enfin la réalité de l'atelier.
2. **La croix de suppression était peu visible** — 26 px, bordée, rouge au
   survol.
3. **La confirmation nomme ce qu'on supprime** : « Supprimer le logement
   « D1 » de l'outil T546 ? » — plus jamais un « Supprimer ce logement ? »
   anonyme.
4. **🗑 Supprimer l'outil** dans le bandeau de chaque outil : confirmation
   nominative avec nombre de logements et prélèvements ancrés comptés,
   instantané pris pour le filet des 30 jours avant mutation.

662/0 ×2, syntaxe 5/5, déploiement dev vérifié.

## [4.117.0] — 2026-10-26, nuit · Le dernier lot avant prod · Hermes

**La demande.** Benjamin : « envoi toute la fin — navigation Première Lecture
et les améliorations (âges généralisés, décliner un gagnant, Ctrl+K, filet
undo). Et passe en prod. »

**Livré.**
1. **La boussole « Première Lecture »** — en tête d'accueil, cinq liens : où
   sont les euros (Synthèse/feuille de route), ce qui tourne aujourd'hui
   (carte atelier), ce qui attend une décision (tableau de bord), ce que la
   campagne a rapporté (panneau La campagne), raconter/transmettre (Synthèse).
   Pas de refonte du modèle de navigation — chaque question saute là où vit
   déjà sa réponse ; la réponse à « on ne sait pas où aller » à la première
   lecture.
2. **Ctrl+K** — la recherche universelle au clavier (le bouton existait, le
   raccourci manquait).
3. **« Ce qui attend »** dans La campagne — âges généralisés : validés 5× pas
   encore passés en série (depuis combien de jours), essais lancés sans mesure.
   Tri par âge décroissant. Le temps qui pousse les décisions, visible.
4. **⇄ Décliner ce gagnant** — sur les fiches en série/validé : crée un
   NOUVEAU scénario « Essai » dans l'OP cible choisie (même machine), outils
   copiés avec des **ids tout neufs** — aucun historique partagé, l'original
   intact.
5. **⤺ Actions récentes (filet 30 j)** — chaque geste structurel (fusion
   Classeur Matis, suppression de logement) prend un **instantané du scénario
   AVANT de muter** ; restauration en un clic depuis le menu •••. 5 gestes,
   30 jours, instantanés > 3 Mo listés « hors filet » (jamais de localStorage
   explosé en silence).

**Porte.** `dernierLotGate` : boussole, liens, âges, déclinaison + clone à ids
neufs, journal, restauration, instantanés pré-mutation, panneaux et boutons.
**Incident du lot, attrapé avant prod** : une insertion mal ancrée a doublé un
appel (`matisPairesDoublons(matisPairesDoublons(…))`) — invisible sur les
données d'exemple, fatal sur les vraies (l'accueil aurait planté dès qu'une
paire existe). Repéré par le `node --check` de protocole, réparé, puis une
salve d'apostrophes bares dans les chaînes single-quote a été réparée
itérativement contre le même juge. 662/0 ×2.

**PROD.** Déploiement de cette version sur
`suivi-optimisation-septfons.surge.sh` **à la demande explicite de Benjamin**
(« passe en prod »), vérifié au md5.

## [4.116.0] — 2026-10-26, nuit · Brique B : la fusion des doublons Classeur Matis · Hermes

**La demande.** Benjamin (26/10) : importer les outils du Classeur Matis dans un
scénario créé avant le Classeur double la même physique — la version manuelle
riche (plan PDF, prélèvements, prix négociés) et la version Classeur officielle
(mabec, correcteur, mise en page). Spec : `DEMANDE_BANDEAU_CPP_ET_FUSION_OUTILS_
A_ZCODE.md`, brique B, portes B.6. La règle actée : **l'identité vient du
Classeur, l'histoire vient du manuel.**

**Ce qui est livré.** Détection sur la fiche scénario (bouton quand une paire
existe) : deux outils même porte-outil + même position. Écran de révision en
trois temps : (1) prévision **pure** — l'outil qui porte l'histoire (plan PDF,
pièces, ou logements ancrés par des prélèvements) garde son id et ceux de ses
logements ; (2) champ par champ : un seul côté renseigné = pris et listé sans
question ; les deux renseignés et différents = **conflit en radio** (manuel /
Classeur), l'application reste bloquée tant qu'une radio pende ; (3)
application sur acceptation seulement, avec bilan (pris du Classeur / gardé du
manuel / unilatéraux / logements non appariés ajoutés ou retirés sur choix) et
le **PDF non retenu téléchargeable** — rien ne disparaît sans avoir été montré.

**Les garde-fous.** Numéro ambigu (3+ outils même clé) : jamais fusionné,
listé « à résoudre à la main ». Deux porteurs d'histoire sur la même paire :
refus explicite. Contrôle **avant mutation** : si un logementId de prélèvement
ne résoudrait plus après fusion, la fusion est refusée et rien n'est touché.
Le défaut reste « ajouter » : sans choix de fusion, le comportement est inchangé.

**Portes.** `fusionGate` (hors-suite) + 9 tests in-suite sur fixtures (B.6) :
un seul T546 après fusion, mabec Classeur présent, plan manuel présent, zéro
logementId de prélèvement cassé, prévision pure vérifiée (les ids du scénario
ne bougent pas avant l'application). Contre-regard : amputation réelle de la
détection → porte tombée proprement, restauration octet-pour-octet. 662/0.

## [4.115.1] — 2026-10-26, nuit · Fix : la cascade du gain retrouve ses barres · remonté par Benjamin

**Le signe.** Benjamin, copie d'écran Chrome : la cascade affiche les chiffres
(0,15 €, −0,08 € plaquettes…) mais aucune barre.

**La cause, sournoise.** Le CSS de la cascade (`.syn2-wf*`) ET celui de la table
comparative v4.30 (`table.synthese.syn2` : regroupements, meilleure valeur en
évidence, légende) ne vivaient que dans le **template JS du rapport de
validation** — le HTML autonome généré pour l'export. La page, elle, n'en a
jamais eu de copie : depuis la v4.31 (a11ae10), la cascade et la moitié de la
table comparative étaient rendues sans style dans l'app. Personne ne l'avait vu
parce que la cascade n'apparaît qu'avec un essai ouvert et des coûts chiffrés.

**Le diagnostic.** 14 blocs `<style>` dans le fichier, 10 dans le DOM : les 4
manquants sont du texte dans les template literals, pas des styles. Piège au
passage : le document n'a **pas de `<head>`/`<body>` explicites** — le navigateur
les déduit, et le premier `</head><body>` du fichier est celui du template, dans
une chaîne JS. Une première insertion s'est donc posée dans le template
(détectée : le `<style>` absent du DOM malgré un fichier correct) avant d'être
retirée octet pour octet et reposée entre le dernier vrai `</style>` et le
premier `<script>`.

**Le fix.** Copie page des 33 règles + porte `cascadeGate` : chaque règle
colorée doit exister **deux fois** (template + page) — une seule occurrence fait
tomber la livraison. Contre-regard par amputation de la copie : porte tombée
proprement, restauration octet pour octet. Le rapport de validation (PDF/HTML
exporté) garde son propre CSS : il est autonome par conception.

**Vérifié.** 652/0, syntaxe 5/5, headless : stylesheet contenant `syn2-wf`
présente, barre test verte `rgb(26,122,63)`.

## [4.115.0] — 2026-10-26, nuit · « La campagne » — la timeline commerciale + la file à compléter · Brique C, Hermes

**La demande.** Benjamin : « cet outil sert aussi commercialement — à suivre
les essais que nous avons faits, les économies que cela a permis, sur une
timeline. » La cinquième question de l'outil (voir l'avis Hermes) : que nous
a rapporté la campagne ?

**Ce qui est livré.** Un panneau « La campagne » (menu •••, groupe Consulter,
+ résumé en tête de Synthèse avec bouton) : la liste des jalons datés (essais
lancés, validations 5×, passages en série), le gain €/an acté par passage en
série, la **courbe SVG cumulée** des économies actées, et la **file « à
compléter »** : jalons sans date, prix/charnière/arêtes manquants sur les
scénarios qui comptent, OP non chiffrables.

**Les règles.** §3.4 : la courbe ne compte que les séries datées — les validés
sont le pipeline, jamais additionnés aux actés ; un total non daté est affiché
à part (« hors courbe, à dater »). §3.5 : un jalon sans date est listé comme
tel, jamais daté en silence. Le scan est un calcul à l'ouverture (fonction
pure, aucun champ persisté).

**Porte.** `campagneGate` : collecteur, courbe SVG, panneau, bouton menu,
résumé Synthèse, jalons non datés, OP non chiffrables, coûts incomplets,
séries non-★ seulement. Deux désaccords attrapés par la porte elle-même à
l'insertion (libellé « jalon non daté », opérateur du garde-fou abandonné) —
corrigés avant d'aller plus loin. Rendu vérifié headless : bouton → panneau →
jalons d'essai listés, « à compléter » présent, courbe absente sur données
d'exemple (comportement attendu : elle naît avec les séries datées réelles).

## [4.114.0] — 2026-10-26 · Le bandeau « Coût pièce » dit vrai · Brique A, prise de main Hermes

**Le déclencheur.** Benjamin, sur une copie d'écran prod : « Explique-moi d'où
vient le meilleur scénario, je ne comprends rien. » La note Z Code
(`NOTE_ERGONOMIE_BANDEAU_A_HERMES.md`) a décodé : le bandeau lisait l'étoile
(l'avant) pendant que les pilules affichaient « passé en série » — trois
temporalités empilées sans être nommées. Avis Hermes
(`AVIS_HERMES_BANDEAU_CPP_2026-10-26.md`), points 1 et 2 **validés par
Benjamin**, qui a ensuite donné la main à Hermes (« vas-y, prends la main et
code tout ça »). Première brique codée par Hermes, contre-regard Z Code à venir.

**La règle de lecture (décision Benjamin).** Production du jour d'une OP = son
scénario `statut === "serie"` (le plus économe des non-★ passés) s'il existe,
sinon la ★ en repli. **L'étoile ne bouge jamais toute seule** — elle reste le
dénominateur du Plan et des verdicts ; la ré-base reste un geste manuel lourd.
Le bandeau affiche trois phrases séparées (§3.4 : actés et possibles jamais
additionnés) : Aujourd'hui (lecture série) · Réalisé (base → aujourd'hui) ·
Reste possible (aujourd'hui → meilleur candidat non-série non-abandonné).
Le % de chemin se calcule sur réalisé ÷ (réalisé + reste possible), plus sur
l'avant seul.

**Le bug latent corrigé au passage.** `meilleur` itérait tous les scénarios
non-★ **y compris les abandonnés** — un abandonné pouvait nourrir le « meilleur
en cours » et le % du chemin. Filtré.

**Le vocabulaire.** Tués : « meilleur en cours », « € prod » (→ « base »),
« passé en série » (→ « en série »), « prod seule » (→ « base seule »). Cinq
états, cinq pilules : Base ★ / En série / Validé 5× / Essai / Abandonné.
Le bandeau s'appelle désormais « Ce que coûte la pièce ».

**Le détail au clic.** Chaque puce OP du bandeau est cliquable : panneau listant
les scénarios de l'OP (coût €/pièce, pilule d'état, écart vs base, gain €/an),
triés par coût, abandonnés grisés, avec le rappel explicite « le ★ reste la base
du Plan et des verdicts ».

**Porte harnais.** `bandeauCPPGate` : lecture série présente, anti-ré-base
gravée, filtre abandonnés, vocabulaire tué surveillé (toute réapparition fait
tomber la porte), panneau et puces cliquables vérifiés. Contre-regard Hermes :
casse « meilleur en cours » réinjectée → porte tombée proprement, restauration
octet-pour-octet. Rendu vérifié navigateur headless : bandeau + panneau de
détail fonctionnels de bout en bout.

## [4.113.0] — 2026-10-26 · Le verdict par outil parle le vrai langage des fiches (bug OP40)

**Vu par Benjamin en prod sur EMAG 1 / 356x26 RPI / OP40** : les badges
« ajouté — absent de la référence » nommaient T543·Plaquette et T546 D1·D1 —
qui ne correspondent pas au Classeur Matis — pendant que la **vraie**
disparition restait muette. Cause : la migration 4.93 a restructuré les
scénarios récents en **[Plaquette (porteuse de données)] + [D1/D2 (mesure,
sans prix/charnière)]**, et l'appariement comparait des logements sans
données — la paire nom D1↔D1 vide-contre-vide masquait que **T543·D1
(11,87 € / 6 arêtes / 30 = 9,8 k€/an)** avait perdu tout porteur côté
candidat : l'incident **exact** du 26/10.

- Seuls les **porteurs de coût** (prix × arêtes × charnière exploitables)
  entrent dans l'appariement — un logement sans données n'est ni paire, ni
  sortie, ni ajout (sa tuile dit déjà « Manque : … »). La demande §4.4 le
  disait déjà : « absent **ou sans prix/charnière chiffrables** ».
- Nouveau secours, avant le positionnel : à l'intérieur d'un outil apparié
  par numéro, un logement relogé **à l'identique** (prix, arêtes, charnière)
  se paire **par données identiques** — tracé (« apparié par données »,
  compté dans la réconciliation).
- Les porteurs restants sortent **nommément** : sur OP40, la ligne du
  verdict affiche désormais « dont sorties du scénario : **−9,8 k€/an
  (T543 · D1)** » — le chiffre exact de la demande.

Vérifié sur le cas réel rev433 (SL500 vs Classeur Matis) : 4 paires porteuses
(données/secours/position tracées), zéro faux ajout, la sortie 9 822 €/an
nommée. 652 tests | 0 échec (+3), contre-regard (filtre retiré → tests
tombés).

## [4.112.1] — 2026-10-26 · Correctif critique : les données réelles retombaient sur l'exemple au chargement

**Trouvé par la répétition générale pré-prod** (la question de Benjamin :
« aucune friction à Matis ») : depuis la 4.101.1 (21/10), quatre états
(`consoReelle`, `planSource`, `consoSemaines`, `planReglages`) étaient
déclarés APRÈS l'appel initial `loadAll()`. Leur assignation au chargement
levait une ReferenceError TDZ, **avalée par le catch silencieux** : les
données réelles retombaient sur le jeu d'exemple — et le premier geste de
saisie aurait alors **écrasé le localStorage** par l'état exemple. Invisible
au harnais (localStorage vide), frôlé au Tour 94 sans diagnostic.

- Les quatre déclarations montent **avant** `loadAll()` (le piège documenté
  depuis le début du cahier, jamais gardé).
- **Double garde** : un test runTests rejoue le chargement avec un état
  (jamais l'exemple), et une porte hors-suite structurelle vérifie que toute
  globale assignée dans `loadAll` se déclare avant son appel. La première
  version de cette porte était **aveugle** (regex dynamique tuée par
  l'échappement Python→JS — le piège des Tours 82/4.100 repris) : le
  contre-regard l'a vue, elle est réécrite **en texte brut, sans regex**.
- Vérifié par la répétition générale : profil 4.97.2 + état réel rev433
  enrichi (PARETO, catalogue, livraisons) → swap 4.112.1 → **tout se charge**
  (10 lignes, PARETO, catalogue), service worker v1 → v7, rechargement
  automatique observé, localStorage intact.

## [4.112.0] — 2026-10-26 · Le complément du verdict par outil (décisions Benjamin du soir)

**Trois décisions tranchées** (complément Hermes `COMPLEMENT_DEMANDE_VERDICT_PAR_OUTIL_A_ZCODE.md`,
contre-regard 4.111.0 rendu et **accepté**) :

1. **L'appariement de secours intra-outil** — un logement renommé (« D1 » →
   « Piste extérieure ») dans un outil par ailleurs apparié par numéro, avec le
   même nombre de logements des deux côtés, s'apparie par position **à
   l'intérieur de l'outil** (jamais entre outils), **tracé** : « apparié par
   secours — noms divergents » dans le dépliant, « N logement(s) apparié(s)
   par secours » dans la réconciliation. Compteurs inégaux → **aucun repli** :
   le déséquilibre reste visible (c'est l'information). Sur le cas réel rev433
   (SL500 vs Classeur Matis) : les paires fantômes sortie+ajout des
   renommages disparaissent (zéro sortie), ne restent que les vrais écarts.
2. **La mention des postes sortis sur le badge du groupe** — « groupe :
   cycle −15 % · dont 1 poste sorti » : un outil de la référence est « sorti »
   quand aucun de ses logements n'est apparié ; il compte dans le groupe
   simultané dont il était membre. Le détail chiffré reste dans « non réparti »
   (sémantique 4.111 inchangée).
3. **Retrait des 8 polices mortes** — Barlow Condensed, Public Sans, IBM Plex
   Mono de la coque d'origine (`fonts/*.woff2`) ne servaient jamais (l'app
   embarque ses polices en base64). Fichiers supprimés, rayées du cache du
   service worker, **CACHE bumpé v6 → v7** (sinon les clients installés
   gardaient l'ancien cache), liste blanche du build nettoyée.

**Vérifié** : 648 tests | 0 échec (+6), contre-regards triples (tracé retiré →
porte tombée ; secours élargi entre outils → test tombé ; police réinjectée au
SW → porte tombée), navigateur sur rev433 (profil nettoyé). Une porte
**fausse au vert** vue au contre-regard : le libellé du secours vivait aussi
dans l'annonce NOUVEAUTES — la porte lit désormais les blocs de rendu, pas le
fichier entier.

## [4.111.0] — 2026-10-26 · Le verdict par outil : le gain se refait en additionnant les tuiles

**La contre-mesure structurelle de l'incident du 26/10** (demande
Hermes/Benjamin, `Hermes Version/DEMANDE_VERDICT_PAR_OUTIL_A_ZCODE.md`) : le
verdict « +16,8 k€/an » du SL500 sur EMAG 1 incluait **silencieusement** la
suppression du logement T543 D1 (9,8 k€/an de la référence à lui seul).

- **Appariement par numéro d'outil, jamais par position** — le piège n°1 :
  supprimer un outil en milieu de liste décalait toutes les comparaisons
  (`flatsSc.indexOf`, banni). Un outil sans numéro ou en doublon : repli
  positionnel pour celui-là seul, **défaut tracé** (« apparié par position »).
- **Le % de cycle par outil, toujours** : badge « cycle −15 % » / « +8 % » /
  « = réf. » calculé sur Vc·f (ratio des temps à géométrie égale) — **jamais
  des secondes inventées** (décision Benjamin). Le groupe simultané affiche
  le ratio de son membre le plus long.
- **Deux leviers séparés, jamais fondus** : technique (Δ plaquettes réf −
  scénario × production, toujours ; libellé « charnière améliorée » /
  « prix plaquette » / les deux / défavorable) et productivité (Δ temps
  machine × taux horaire, **seulement si le chrono est complet des deux
  côtés**, groupes respectés : max, pas somme).
- **Le dégradé rouge → vert colore le gain €/an de l'outil** (liseré + fond,
  continu, 0 = gris neutre, jamais imprimé) ; le badge texte porte le sens.
- **Sorties et ajouts nommés** : badge « ajouté — absent de la référence » /
  « sorti de : … » sur les tuiles, ligne « **dont sorties du scénario** » en
  rouge dans le verdict.
- **La réconciliation** : sous la grille, tuiles + sorties − ajouts + non
  réparti = verdict — l'écart résiduel (rebut, pièces, temps machine des
  sorties) sort **en clair**, jamais masqué (§3.5).

Vérifié sur le cas réel rev433 (SL500 vs Classeur Matis, EMAG 1 OP40) :
sorties 9,5 k€/an, ajouts 7,8 k€/an, non réparti 14,5 k€/an, verdict
16,1 k€/an — le verdict se refait en additionnant les tuiles.

## [4.110.0] — 2026-10-26 · Brique B (UI) : le badge de codification sur les fiches scénario

**Le chantier commercial se referme** (D → A → C → B, toutes livrées). La
codification — deux dates par article du catalogue depuis la 4.106 — devient
**visible là où le scénario est jugé** : dans « Scénarios en validation — le
gain par poste » du Plan, chaque fiche scénario porte à côté de son état un
**badge dérivé** :

- **codifié** (pilule verte, comme au catalogue) — tous les articles du
  scénario le sont : le **cycle de commande standard** est accessible ;
- **codification attendue X j** — la demande est posée chez Matis, l'âge de
  l'attente est la métrique (l'argument LKT640) ; les articles manquants
  sont nommés dans l'info-bulle ;
- **codification non demandée** — le cycle standard est inaccessible,
  **BADP seulement** (montants et récurrence limités).

La couche générée « base excel » et un scénario sans article ne portent
**aucun badge** (hors exigence, Hermes Q2 — jamais d'article fantôme à
coder). Le badge est une fonction pure (`badgeCodifScenario`), testée dans
la suite (5 tests nouveaux) et gardée par une porte hors-suite qui lit le
fichier réel. **Hygiène au passage** : la porte « coque » du harnais
cherchait encore la police Barlow Condensed — périmée depuis le passage de
la coque au brand guide (4.109) ; elle vérifie désormais Open Sans
Condensed présente et Barlow bannie.

## [4.109.1] — 2026-10-25 · La palette de la coque passe au brand guide (fini le noir)

**Le retour.** Benjamin : « les couleurs ne sont pas respectées, par exemple
trop de noir ». Cause : l'auto-designer avait **remappé le token `--blue` de
l'app sur du graphite #23282b** — or TOUS les accents de l'outil (boutons,
liens, onglets actifs, chiffres) reposent sur `--blue` : tout rendait noir.
S'ajoutaient un signal orange (#c2410c), des bandeaux tête/KPI graphite et
un fond crème chaud — trois palettes qui ne sont pas la marque.

**Le re-mappage complet sur le brand guide** (11 substitutions + 3 blocs) :
- `--blue` → **#1B5EA6**, `--blue-dark` → #154D8A, `--blue-bg` → #E8F0FB —
  tous les accents de l'outil redeviennent bleus ;
- `--spk-signal` orange → **#1B5EA6** (sélection, focus, logo du rail) ;
- `--head` (bandeau de titre) et `--fill` (blocs KPI) graphite → **bleu
  #1B5EA6**, texte blanc — les grands chiffres blancs sur bleu, comme le
  guide ;
- fond crème #ece8df → le **gris neutre** #e8eaed, surfaces **blanches**,
  bordures #e5e5e5, blanc chaud #fffdf8 → blanc pur (6 usages) ;
- **le rail graphite → dégradé bleu SPK** (#1B5EA6 → #154D8A), signal
  blanc, poignée bleue ;
- rouge → **#E2001A** / #B8001A / #FCE8EA, vert → #1a7a3f ;
- **mode nuit** : surfaces sombres conservées, mais l'accent orange devient
  un bleu lisible (#8AB8DD) — plus d'orange nulle part.
Le noir ne reste que dans le **texte** (#1a1a1a), comme le guide.

## [4.109.0] — 2026-10-25 · Le filigrane de ligne revient + les polices du brand guide SPK

**Le filigrane avait été tué par la coque.** `appliquerFondLigne()` (v4.27)
pose la teinte et le code de la ligne (EMAG 1, HESSAPP…) en image de fond du
body — la coque de navigation (4.100) posait `body { background-image: none
!important }` par-dessus : le filigrane existed but was invisible. La règle
passe en `background-color` simple : la teinte et le code traversent la
coque, le texte du filigrane passe en **Open Sans Condensed**.

**Les polices passent au brand guide SPK** (`SPK_CeramTec_BrandGuide.html`) :
- **Open Sans Condensed 700** pour les titres et les grands chiffres (le
  `--font-cond` du guide, ex-Manrope) ;
- **Open Sans 300–800** pour le corps et l'interface (le `--font` du guide,
  ex-Roboto) — police variable, une seule face embarquée ;
- IBM Plex Mono conservée pour les données (le guide n'en prescrit pas pour
  ce rôle) ;
- embarquées en **base64** (police variable woff2 : 2 faces, ~85 Ko — le
  fichier a même maigri) : zéro appel réseau, l'outil reste 100 % hors ligne.
Les **couleurs restaient déjà celles du guide** (bleu #1B5EA6, rouge
#E2001A, vert #1a7a3f, encre #1a1a1a — contrôlées par les portes
d'identité, inchangées).

Les portes d'identité du harnais suivent la marque : titres « Open Sans
Condensed » ≠ corps « Open Sans » (trois formes), face réellement embarquée.

**La coque aussi.** L'auto-designer avait doté la coque de ses propres
polices (Barlow Condensed / Public Sans) et ses `:root` **redéfinissaient
les tokens** par-dessus ceux de l'app : le corps et les titres mesurés
restaient en Barlow/Public Sans malgré le changement de tokens. Les tokens
de la coque s'alignent sur le brand guide et ses @font-face locaux
(Barlow/Public Sans) sont retirés — les faces embarquées par l'app font
foi. Vérifié au calculé : corps « Open Sans », titres « Open Sans
Condensed », filigrane « E1 » posé.

## [4.108.0] — 2026-10-24 · Brique C : « Où investir — les priorités »

**La demande.** Benjamin (23/10) : repérer rapidement les applications sur
lesquelles concentrer les efforts — les dépenses fortes, les forts
potentiels, les validés non déployés, les prometteurs à essayer, les
opportunités sans données.

**La méthode (validée à trois).** Deux AXES jamais fondus en un score
(ChatGPT n°2) : le **potentiel** (dépense de production actuelle et gain
€/an) et la **facilité de concrétisation** (la prochaine étape + les freins,
dont la codification en attente avec son âge — décision Benjamin). **Cinq
paniers** : (1) validés pas encore en série ; (2) essai positif, validation
à compléter — les essais conformes comptés contre le protocole 5× ; (3)
dépense forte **jamais travaillée** (tout gain de durée de vie se multiplie
par cette dépense) ; (4) **données insuffisantes** — ce qui manque est nommé
(volume, prix/DDV, chiffrage du candidat) ; (5) **travaillé et arrêté —
motif** (Hermes Q3 : le cas SN60 — une information, pas un échec à cacher).
Les postes déjà en série sortent de la course à courir et sont rappelés en
contexte.

**L'univers plaquettes (Hermes Q3).** Un article de la base 2025 sans aucun
lien outillage (ni dans un logement, ni au catalogue) sort du périmètre sur
une **ligne explicite** — « hors périmètre plaquettes : X €/an non comptés
(embouts, rondelles…) » — le Pareto continue de se réconcilier, rien n'est
masqué en silence. Une machine déclarée **sans aucun scénario** n'est pas
une priorité (rien à y investir encore).

**Implémentation.** `planPrioritesData(recap)` (pure, source unique
planRecapGains) + `planPrioritesHTML(recap)` ; la détection des fautés se
fait sur la liste des candidats elle-même (`gainPoste` les exclut du
« meilleur » depuis la 4.101 — invisibles dans refs, retour terrain du
correctif SN60). Section posée dans le tableau de bord du Plan, entre
« Scénarios en validation » et les graphiques.

Harnais : +7 assertions (cinq paniers calibrés sur cinq postes — EMAG 1 et
le cas SN60 sur EMAG 2/OP40 —, potentiel/étape/compte d'essais, manque nommé,
motif, univers plaquettes). API : `planPrioritesData`.

## [4.107.0] — 2026-10-24 · Brique A : la décomposition des leviers (vie / prix)

**La demande.** Benjamin (23/10) : « montrer qu'une amélioration de durée de
vie de 30 % peut générer davantage d'économies qu'une simple baisse du prix »
— le Plan chiffrait un gain global par scénario sans dire d'où il venait.

**La méthode (validée avec Hermes, ses cinq conditions).**
- Le poste plaquettes d'un scénario s'écrit **P = p̄ × q** : prix moyen des
  plaquettes consommées (pondéré par l'usage de chaque logement) × nombre de
  plaquettes par pièce. La décomposition opère sur ces **totaux** — jamais un
  appariement logement à logement, les outils base/candidat peuvent différer
  (piège signalé par Hermes).
- **Trois termes exacts** : gain prix seul = (p̄_base − p̄_cand) × q_base ×
  volume (usage de la base) ; gain vie seul = p̄_base × (q_base − q_cand) ×
  volume (prix de la base) ; interaction = (p̄_base − p̄_cand) × (q_base −
  q_cand) × volume. Identité vérifiée au centime : vie + prix − interaction
  = gain plaquettes = l'écart `coutsDetail(...).plaquettes × volume` (D3).
- **Condition 1** : le poste plaquettes seul — machine/rebut/pièces
  détachées restent dans le gain total. **Condition 3** : les hors course
  sont exclus en amont par `gainPoste`. **Condition 4** : base ou candidat
  sans prix/DDV exploitable → la ligne affiche « — », jamais 0. **Condition
  5** : `gainPoste` porte désormais `perimetrePartiel` — quand le temps
  machine est exclu de la comparaison, le gain total porte le badge
  « gain outillage — levier cycle non chiffré ».

**L'affichage.** Dans « Scénarios en validation — le gain par poste », deux
colonnes nouvelles : **Levier vie** (+X % de durée de vie effective, moyenne
pondérée → gain €/an) et **Levier prix** (−Y % de prix moyen consommé → gain
€/an) ; info-bulles avec l'interaction et le coût plaquette par pièce de
chaque côté (affinage ChatGPT) ; note de lecture sous le tableau.

Harnais : +6 assertions (recoupes exactes du cas prix ÷2 / vie ×2, cohérence
D3, outils différents, condition 4, interaction négative). API :
`decompositionLeviers`.

## [4.106.0] — 2026-10-23 · Brique D : le dossier de visite + la couche « codifié »

**Le cycle de conception.** Proposition Z Code (A–E) relue par Hermes
(5 conditions de méthode) et ChatGPT (3 affinages), sémantique de
« codifié » tranchée par Benjamin (23/10). Ordre convenu : D → A → C → B.
Ce tour livre **D** et la **couche de données de B** (les deux dates), dont
D a besoin pour porter les freins.

**La codification (données).** Deux dates par article du catalogue
(`codificationDemandeeLe`, `codifieLe`), saisies dans le panneau Catalogue,
voyageant avec le suivi. État dérivé par article (`etatCodification`) et par
scénario (`codificationScenario`) : un scénario n'est codifié que si TOUS ses
articles le sont, l'écran dit lequel manque ; la couche générée « base excel »
est hors exigence (jamais d'article fantôme à coder). Sémantique affichée :
codification par le service administratif de Matis, prérequis du cycle de
commande standard — sans elle, BADP seulement.

**Le dossier de visite (D).** Panneau dédié (depuis l'accueil ou le Plan) :
- la référence est `derniereVisite`, posée par Benjamin, **préremplie à la
  dernière livraison**, geste « ✓ Visite faite (aujourd'hui) » au retour ;
  à l'import, on garde la plus récente des deux dates ;
- **gains en course** : source unique `planRecapGains` — les actés sont
  **qualifiés** « cycle standard » (tous les articles codifiés) ou **« via
  BADP »** (codification en attente, âge affiché — un gain acté sous BADP
  n'est pas un gain à l'échelle, décision Benjamin) ; les trois sous-totaux
  ne se fusionnent jamais, les possibles restent à part (§3.4) ;
- **codification en attente chez Matis**, la plus vieille d'abord —
  « LKT640 : demandée le 28/08, X jours d'attente » est l'argument porté à
  la hiérarchie ;
- **essais de la fenêtre** avec résultat (réutilise `planChronologieEssais`,
  le marcheur canonique — jamais un second historique), conformes comptés
  pour le protocole 5× ;
- **scénarios validés ou en série** (état actuel), **sujets bloqués** (essais
  clôturés avec motif, hors course, abandonnés — trois listes), **projets
  ouverts tous âges** (les anciens marqués, ChatGPT n°3).

Aucun K, aucun P_req dans le dossier (sanitiseur du pattern Mission).

Harnais : +10 assertions (états de codification, exclusion base excel,
dérivation par article, qualification BADP vs cycle standard, fenêtre du
dossier). API exportée : `etatCodification`, `articlesScenario`,
`codificationScenario`, `dossierVisite`, `dateIsoMax`, `joursDepuis`.

## [4.105.0] — 2026-10-22 · Dé-branding en-tête, graphique lisible, scénarios en validation

1. **Le nom SPK sort de l'en-tête** : titre d'onglet, eyebrow du bandeau,
   pied de page → « Suivi d'optimisation ». Le monde A4 (impression, rapports
   autonomes) reste brandé — le logo y vit (LOGO_SPK_SRC), décision des tours
   précédents.
2. **Graphique du Plan enfin lisible** : la cause n'était pas la taille du
   SVG mais la **grille à deux colonnes** qui le réduisait à ~50 % (viewBox
   980 rendu dans ~520 px). Pleine largeur désormais (1 colonne), polices
   remontées (axe 12,5, libellés 12, titre 12,5).
3. **« Scénarios en validation — le gain par poste »**, nouvelle section en
   tête du tableau de bord, sous le bandeau : chaque poste × référence avec
   son scénario en course, son **état réel** (validation en cours — essai
   positif / en série — gain acté / essais en cours) et son économie €/an.
   Groupes ordonnés (la validation d'abord), cumuls **étiquetés** par groupe,
   jamais additionnés entre eux (§3.4). Source unique : `gainPoste` (refs
   meilleur/gain/serie) — le tableau ne peut pas contredire le bandeau ni
   l'Accueil. Les scénarios ⛔ arrêtés ne courent plus : hors de ce tableau,
   visibles sur leur fiche.

## [4.104.0] — 2026-10-22 · Sept retours du terrain sur le Plan et la coque

**Le lot (Benjamin, 22/10), un par un :**
1. **Graphique illisible** : le SVG du Plan passe à 330×980 (libellés 11,5 px).
2. **La simulation entre dans le graphique** : en base annuelle, chaque article
   simulé (prix et/ou vie posés dans le tableau) porte sa **seconde barre
   « simulé »** dans le Pareto, reconstruit **à chaque frappe**
   (`majParetoPlan` lit les champs du tableau — les mêmes chiffres que les
   barres ligne à ligne). Le tableau de données gagne la colonne Simulé.
3. **Les consommations ne restent pas** : la cause était l'import « Remplacer
   tout » d'un suivi JSON qui ne porte pas la base 2025 — il l'**effaçait**
   (assignation directe). Désormais une base lue ici ne peut être remplacée
   que par un fichier qui en porte une. (Le pareto hebdo et le mode du Plan
   voyageaient déjà depuis la 4.101.1.)
4. **Le pictogramme deux-cercles** était une légende de couleurs de champs
   restée seule (un `title`, aucun listener) — retirée ; l'information
   rejoint le bloc d'aide ⓘ (« bleu = calculé, clair = éditable »).
5. **L'upload du Pareto au milieu de page** : les contrôles de consommation
   (source, fichiers, postes comptés, réglages) montent **en tête du Plan**,
   avant le tableau de bord — la base d'abord, l'outil ensuite.
6. **Le logo SPK sort de l'outil** (header + rail). Il reste embarqué
   (`LOGO_SPK_SRC`) uniquement pour brander les rapports A4.
7. **L'onglet Tableau ne revenait pas** : les panneaux dérivés de l'Accueil
   (Plan, Simulateur, Catalogue, Comparaison, Historique, Backlog) n'étaient
   pas fermés au changement d'écran du rail et recouvraient la destination
   (même z-index, plus tard dans le DOM). La coque les referme désormais
   (`spk-shell.js`, `SURFACES_SECONDAIRES`).

**Vérifié** : 606/0, syntaxe 0 erreur, build coque 4 transformations,
navigateur sur le DEV servi : logo absent (header + rail), légende absente,
Tableau revient après le Plan, contrôles en tête, graphique 330 px avec
colonne simulée. **DEV** : 4.104.0 servie, SHA identique au `dist/`.
**PROD : rien** — 4.97.2.

## [4.103.0] — 2026-10-21 · Le prix SPK par défaut sort du code — à la source

**Le chantier confié au verrou.** Hermes (Tour 84) a rendu le verrou à Z Code
avec quatre sujets : valider le tableau de bord live du Plan, valider l'ordre
de résolution de l'auteur d'un essai, valider la porte hors-suite réécrite,
et régler « le build retire `prixSpk` du monolithe — les deux mondes
divergent ».

**Validé sans correction.**
- Ordre de résolution de l'auteur (chronologie du Plan) :
  `redigePar > operateur > equipe > auteur de session` — conforme au sujet du
  verrou (`bilan_economique.html`, `planChronologieEssais`).
- Porte hors-suite 4.102 : 5 contrôles réels (listener de la case prix
  validé, 5 fonctions du tableau de bord, gains actés/possibles jamais
  additionnés — contrôle posé **sans regex**, par découpage en lignes, la
  leçon du faux vert ; pas de réseau dans les SVG ; montage dans
  `renderPlan`).
- Tableau de bord live : rendu vérifié au navigateur sur la base 2025.

**Corrigé : la divergence prixSpk.** La décision Benjamin du 20/10 (« chaque
plaquette a son prix ») était portée par `outils/build-coque.mjs` SEUL : sept
transformations amputaient le fichier servi du prix par défaut, de la
suggestion KY3500 à 5 €, du contrôle et du listener — pendant que le
monolithe, le harnais et les tests continuaient de vivre avec. Le fichier
servi et la source testée n'étaient plus le même logiciel. **Le retrait vit
désormais dans `bilan_economique.html`** (initialisation `planReglages`,
suggestion KY3500 sans prix, repli `ciblePrix`, contrôle UI, listener,
placeholder, test 4.86 mis à jour) ; le build ne détourne plus rien et son
garde-fou devient une **porte de principe** : une seule occurrence de
`prixSpk` = build en échec. Une porte harnais équivalente verrouille la
source entre deux builds.

Conséquence visible : le champ « Prix cible » des lignes du Plan démarre
vide (plus de placeholder 5) — le prix de la plaquette visée se pose à la
main, comme les vrais devis.

## [4.102.0] — 2026-10-21 · Le Plan de conversion devient un tableau de bord live

**La commande.** « Sur le plan de conversion il serait chouette d'avoir 1 — les gains
estimés quand les scénarios sont passés en série ET les gains possibles des
scénarios en cours d'essais positifs, ainsi que des vues graphiques des
consommations par rapport aux scénarios de base ET une chronologie des essais
réalisés depuis le premier essai (important pour justifier mon travail ainsi
que celui de Matis à sa hiérarchie) — ensuite la case PRIX CONFIRME correspond
à quoi ? c'est troublant… repense ce plan de conversion comme un vrai tableau
de bord live des travaux et essais en cours mais aussi un outil de prospective
globale. »

### Corrigé — la case « PRIX CONFIRME » était MORTE
- **Diagnostic** : une seule occurrence de `data-planconf` dans tout le
  fichier — le HTML — et **aucun listener**. Le champ `confirme` était lu par
  `planLignes()` et par le total, mais **jamais écrit** : cochée ou non, le
  total ne changeait pas. Le titre « Prix cible confirmé » mentait sur les
  deux points (il ne validait que le prix, et son effet n'existait pas).
- **Fix** : case câblée (`renderPlan` → listener → `e.confirme` → `saveData`),
  intitulé « **Prix validé** », infobulle explicite, et le total annonce
  « X €/an dont N prix validés ».

### Ajouté — le tableau de bord live
- **Bandeau de 4 blocs** : *Gains actés* (scénarios passés en série), *Gains
  possibles* (essais en cours **positifs** : ≥ 1 essai conforme, pas de
  `scenarioEchec`), *Écart* (le promis mais non confirmé), *Essais réalisés*.
  **Les gains actés et projetés ne sont jamais additionnés** (constitution
  §3.4) : deux chiffres, deux blocs, pas un total qui mélange.
- **Vues graphiques** (SVG pur, sans dépendance réseau — §5.5) : Pareto des
  articles (coût annuel) et **base face à cible** par poste en €/an. Le
  **tableau des données reste sous chaque graphique** (§5.6 : un chiffre qu'on
  ne peut pas justifier n'est pas affiché).
- **Chronologie des essais** : frise SVG (un point par essai, couleur par
  état : conforme / non conforme / arrêté / en cours) depuis le premier essai,
  tableau complet (date, poste, scénario, auteur, état, mesures) et
  **« Qui a fait quoi »** (répartition par auteur — pour justifier le travail
  devant la hiérarchie).
- **Source unique** : tous les gains viennent de `gainLigne` / `gainPoste` —
  jamais recalculés. Le Plan et l'Accueil racontent la même histoire.

### Vérifié
- **606 tests | 0 échec** (13 portes nouvelles : 5 de logique + 1 hors-suite).
- **Contre-regard en série** (3 régressions injectées, restauration vérifiée
  par SHA-256 identique) :
  1. listener de la case supprimé → **vue** (porte hors-suite) ;
  2. bandeau de gains retiré du tableau de bord → **vue** ;
  3. gains actés et possibles additionnés → **vue** — après **durcissement de
     la porte** (elle ne l'était pas : le cadrage s'arrêtait à la première
     accolade fermante, et la regex `[^\n]` devenait un vrai saut de ligne dans
     la chaîne Python non-raw — le piège d'échappement documenté, qui faisait
     passer la porte au vert sans rien voir). Réécrite sans regex, par
     découpage en lignes.
- **DEV** : 4.102.0 servie, **empreinte identique** au `dist/` local
  (1 641 678 o). **PROD : rien** — 4.97.2.

## [4.101.1] — 2026-10-21 · La Synthèse réapparaît ; le tableau des consommations reste en mémoire

**Les deux remontées de Benjamin.** (1) « La page Synthèse n'apparaît plus quand
on va et vient » ; (2) « pourquoi faut-il toujours recharger le tableau des
consommations annuelles, pourquoi ne reste-t-il pas en mémoire ? »

### Corrigé — le voile qui mangeait la Synthèse
- `ouvrirPanneau` (Accueil, Tableau…) laisse le **voile modal** (`panelBackdrop`,
  z-index 40) visible. La Synthèse, bloc en flux **sans z-index**, s'affichait
  **derrière** ce voile — et le premier clic (reçu par le voile) appelait
  `fermerPanneaux`, qui refermait tout. v4.100.4 avait réglé l'empilement des
  écrans du rail, pas ce voile.
- Le handler `syntheseBtn` ferme maintenant **proprement** les panneaux (voile
  inclus) avant d'afficher, puis remonte en haut de page.
- `outils/build-coque.mjs` : la transformation « scrollIntoView » du même
  handler est **retirée** (elle vivait dans la coque, l'ancre n'existe plus) —
  le build redevient reproductible.

### Ajouté — la consommation réelle voyage avec le suivi
- `consoReelle` (classeurs semaine), `planSource` (théorique / réelle ×52 /
  annuelle 2025), `consoSemaines` et `planReglages` entrent dans le **payload
  format 8** (`payloadSuivi`, `loadAll`, import : l'entrant gagne s'il les
  porte, sinon la locale reste). Plus de relecture de classeurs à chaque
  ouverture — même règle de transport que la base 2025 (v4.92).
- Les noms de fichiers et la date de lecture voyagent aussi : la provenance
  reste lisible (§3.5).

### Vérifié
- **593 tests | 0 échec** (2 portes nouvelles : transport + « null jamais inventé »).
- Incident de build assumé : un premier déploiement est parti avec le dist
  périmé (4.101.0) pendant que le build échouait sur l'ancre retirée — corrigé
  (transformation retirée du build), reconstruit, **redéployé**, vérifié curl :
  **4.101.1 servie, empreinte identique au dist/ local**.

## [4.101.0] — 2026-10-21 · ⛔ FAILED : le scénario fauté sort des gains — et les flèches de saisie reviennent au bureau

**La commande de Benjamin.** Deux choses : (1) la saisie des valeurs numériques
est peu pratique hors mode atelier (exemple : prix plaquettes) ; (2) un essai
arrêté avant sa charnière doit sortir le scénario de la course — tampon « failed »
— sinon la synthèse ment. Son exemple : **OP40 EMAG 2 / DV 356x26, les essais
SN60 n'ont rien donné de bon, et le récap affiche pourtant un gain.**

### Ajouté — le scénario hors course
- **`scenarioEchec(sc)`** — deux preuves **calculées, jamais saisies** :
  (a) un essai **clôturé avant sa charnière** (motif posé) ; (b) une campagne
  **finie sans un seul essai conforme**, au moins un non conforme. Les essais
  encore en cours ne condamnent personne. Le scénario de production (★) ne peut
  jamais être fauté.
- **Tampon ⛔ FAILED** : verdict du scénario (« hors course », motifs en toutes
  lettres), tuile du rail, ligne « Statut de validation » de la vue de synthèse.
  Les chiffres restent affichés (transparence), mais le scénario est **exclu du
  choix du « meilleur scénario »** dans `gainPoste` — donc des gains projetés du
  tableau de bord, de l'A4 Mission et du chemin prod → cible. Le cas SN60 : le
  gain disparaît du récap, la fiche raconte pourquoi.
- **Alignement de la charnière sur le réel** — à la clôture d'un essai arrêté
  avant charnière, le panneau propose (cochée par défaut) de porter la charnière
  des logements suivis à la **dernière pièce réellement atteinte**. Geste
  explicite, jamais une réécriture silencieuse ; l'essai clôturé reste la trace.
- **`charniereReelle` corrige** : un essai arrêté est une **fin de vie réelle**
  (borne inférieure levée) — avant, il remontait la moyenne SANS déclencher
  l'alerte d'écart charnière, et le coût réel restait invisible.

### Changé — saisie numérique
- **Hors mode atelier**, les flèches d'incrément des champs `number` (prix,
  arêtes, charnières, volumes, seuils…) sont **affichées en permanence** —
  Chrome ne les montrait qu'au survol, au point qu'on ne savait pas qu'elles
  existaient. Le `step` de chaque champ redevient un contrôle de souris. Le
  mode atelier garde ses champs nus (règle historique : pas de flèches pour les
  gants).

### Vérifié
- **591 tests | 0 échec** (9 portes nouvelles : détection, exclusion gainPoste,
  charniereReelle, tampon verdict — plus 1 cas sain négatif).
- **Contre-regard** : exclusion désactivée par injection → **1 échec vu**
  (`gainPoste` re-prenait le scénario fauté) → restauration octet pour octet
  (SHA-256 identique), retour 591/0.

## [4.100.0] — 2026-10-20 · La coque est dans le repo git, et le rail ne disparaît plus

**Ce que fait ce tour.** La coque de navigation construite le 20/10 par l'agent
`auto-designer` (rail graphite, barre d'onglets mobile, écrans plein écran, Plan
de conversion en page de travail, direction « Console d'atelier ») est **portée
dans le repo git**. Elle n'y était pas : le `dev-build` de l'auto-designer
vit hors git, construit depuis un snapshot de la prod 4.97.2, et le repo git
déployait **aussi** sur le même domaine dev. Le 20/10 à 19h45, le repo git a
**écrasé** cette coque (Benjamin : « pourquoi on est revenu sur l'ancien design
!!!! sans la barre latérale etc »), restaurée à 20h12. Option A (Benjamin) :
le repo git redevient l'unique source.

**L'architecture, pour que le repo reste utilisable.** La coque vit dans des
fichiers à part — `spk-app.css` (thème) et `spk-shell.js` (comportement) —
et `outils/build-coque.mjs` l'assemble au **déploiement**, dans `dist/`. Le
monolithe versionné reste le logiciel métier **seul** : un tour de Z Code ne
doit pas se retrouver avec un diff de 1,5 Mo parce que la coque a été
réinjectée. Le build est **idempotent** (0 transformation au second passage,
fichier inchangé) et **échoue bruyamment** si une ancre manque : pas de
transformation silencieusement sautée.

**Le défaut que le portage a mis au jour : le rail était invisible.** Le rail
est en `position: fixed` (z-index 60), mais les surfaces plein écran
(`.panel.panel-large`, `#backlogWrap`) sont en `inset: 0` avec
`z-index: 80 !important` : elles passent **au-dessus** et le recouvrent
entièrement. Le rail était dans le DOM, mesuré à 248 px, avec son fond
graphite appliqué… et invisible à l'écran. C'est ce que Benjamin a vu.

Le correctif a deux volets, parce que les deux doivent être vrais : le rail
passe en `z-index: 90`, et les écrans plein écran **s'arrêtent au bord du
rail** (`left: 248px` + `right: 0` + `width: auto` — le `width: auto` est
indispensable, un `left` seul produisait un panneau de 248 + 100 % qui
débordait de 248 px).

**La poignée de repli reste active en plein écran** (Benjamin, 20/10). La
refonte la masquait (`opacity: 0; pointer-events: none`) : le rail était donc
visible mais non repliable depuis un écran de travail — changer d'écran
imposait de refermer l'écran, ce qui est un détour. La poignée reste
cliquable, le bouton **Retour** reste disponible à côté : les deux gestes
coexistent.

**Vérifié** : `node --check` 5/5 · harnais **583/0** sur le fichier de
déploiement · mesures à 1440 (rail 248 px, panneaux x=248→1418), 1024
(rail 84 px, panneaux x=84→1002) et 390 (barre basse, panneaux x=0) :
**0 débord horizontal** aux trois largeurs · repli en plein écran testé
(rail caché, panneau et contenu repassent à x=0/1418, sans débord) ·
captures à l'œil : rail visible, contenu après le rail, poignée active en
plein écran. **PROD : rien** — la prod reste en 4.97.2.

## [4.100.4] — 2026-10-21 · Les onglets du rail se remplacent au lieu de s'empiler

**Le défaut, vu par Benjamin.** « les onglets tableau et synthese ne
fonctionnent pas. »

**Le diagnostic, par reproduction.** Sur profil neuf avec les données rev431,
les handlers funcionnent (aucune erreur JS, panneaux non masqués) — mais la
capture d'écran montrait le vrai problème : après un clic sur **Synthèse**,
l'écran restait sur le **Tableau de bord**. Les écrans du rail **s'empilaient**
au lieu de se remplacer : la Synthèse est le bloc en flux de l'app d'avant la
coque (`margin-bottom:18px`, aucun z-index), et la coque affiche Accueil /
Tableau / Atelier / Matis en plein écran à `z-index:80`. Cliquer Synthèse
l'ouvrait bel et bien — **derrière**. Morte pour l'utilisateur. Et rien ne
refermait jamais l'écran précédent : cinq écrans qui se recouvrent ne sont pas
une navigation.

**Le correctif (dans la coque, qui possède le rail).**
1. **Exclusivité** : cliquer un onglet du rail referme les autres surfaces
   (phase de capture, avant les handlers de l'app — la logique de l'application
   n'est pas réécrite).
2. **La Synthèse devient un écran à part entière** : onglet actif marqué,
   bouton **Retour** fonctionnel (elle n'est pas un `.panel`, `fermerPanneaux`
   ne la voyait pas), affichage reparti du haut de la page.

**Vérifié dans l'outil** — matrice complète : Accueil→Synthèse ✓ (onglet actif,
Retour affiché) · Synthèse→Tableau ✓ · Tableau→Atelier ✓ · Atelier→Synthèse ✓
(le cas exact du défaut) · Retour depuis la Synthèse ✓ · Synthèse→Synthèse
(bascule off) ✓ · Matis→Accueil ✓ · chaîne longue : un seul écran à la
fois ✓. Zéro erreur JS. Porte `rail exclusif 4.100.4` (5 points),
contre-regards : exclusivité retirée, Synthèse sortie des espaces, fermeture
Retour supprimée — **3/3 détectés**. Harnais **583/0**.

## [4.100.3] — 2026-10-20 · L'import prévient avant de retirer des essais

**Le défaut, vu par Benjamin.** « Je ne retrouve pas tous les essais réalisés
(exemple PCI 5 OP40) quand j'importe les JSON dans l'outil sur la branche
DEV. »

**Le diagnostic, par reproduction.** J'ai rejoué l'import avec les VRAIS
fichiers du 13/10 sur le build dev. Résultat : importer `rev431` (7 essais,
dont PCI 5 / OP 40 / Process actuel) avec « Remplacer tout » garde les
**7 essais** — le code d'import et la fusion sont **sains**. Puis importer
`rev425` (5 essais) avec « Remplacer tout » → **5 essais, PCI 5 disparu**.
La perte vient du geste, pas du code : **plusieurs JSON importés à la suite
avec « Remplacer tout » (le bouton par défaut) ne laissent que le dernier.**

**Deux pièges aggravants, constatés dans les fichiers.**
1. **Le numéro de révision ne dit pas quel fichier est le plus complet.**
   `rev432` (6 essais, essai PCI 5 du 09:22) porte un numéro PLUS GRAND que
   `rev431` (7 essais, essai PCI 5 du 10:11) : deux postes incrémentent chacun
   leur compteur. Prendre « le numéro le plus haut » a pris le mauvais fichier.
2. **`ETAT_FUSION_PROPRE_v5` (le fichier qui « fait référence ») a perdu le
   scénario « Process actuel » de PCI 5 / OP 40** : son essai y est posé sur le
   scénario « Classeur Matis » (le scénaro-placeholder de l'import Matis). Entre
   v4 (12:02) et v5 (14:05), le vrai scénario a disparu de l'arbre. Chercher
   l'essai sur « Process actuel » dans v5 = ne rien trouver.

**Le correctif.** L'écran de choix d'import compare désormais le **nombre
d'essais** reçu et local — la révision ne suffit pas, le contenu est le seul
garde honnête. Si le fichier reçu en porte moins, un avertissement chiffré
s'affiche **avant les boutons** : « Ce fichier contient N essais de MOINS que
vos données actuelles (X reçus contre Y ici). « Remplacer tout » les
retirerait. « Fusionner » les garde. »

**Vérifié dans l'outil** : import rev431 → pas d'avertissement · import
rev425 → « 2 essais de MOINS (5 reçus contre 7) » · Fusionner → 7 essais
retrouvés · re-import rev431 → pas d'avertissement. Porte `import 4.100.3`
(3 points), contre-regards : compteur retiré, comparaison retirée —
détectés. Harnais **583/0**.

**Pour récupérer les essais aujourd'hui** : importer
`Downloads/SuiviOptimisation_rev431_20261013-1627.json` (le fichier le plus
complet : 7 essais) — avec « Remplacer tout » ou « Fusionner », les deux
restaurent tout, PCI 5 / OP 40 / Process actuel compris.

**Précision (21/10).** Le point 2 ci-dessus n'était pas une perte : Benjamin
confirme avoir lui-même transféré l'essai PCI 5 vers « Classeur Matis ». Le
piège restait réel — un essai sur le scénario d'import Matis se retrouve
difficile à retrouver — mais les données de v5 étaient saines.

## [4.100.2] — 2026-10-20 · Les corrections arrivent maintenant, même sur un poste déjà ouvert

**Le défaut, vu par Benjamin.** « Problème toujours présent bro. » — alors que
la 4.100.1 était déployée, vérifiée sur l'URL publique, et mesurée correcte.

**Pourquoi la 4.100.1 ne se voyait pas chez lui.** Le correctif était dans
`spk-shell.js` — et `spk-shell.js` était servi **cache d'abord** par le
service worker. Le cache ne se purge que si le *service worker* change ; or
c'est le shell qui changeait, pas le SW. Le nouveau SW ne se réinstallait donc
pas, l'ancien shell restait en cache, et la correction était déployée,publiée,
vérifiée — et invisible. Le profil de test utilisé pour vérifier (un profil
Chrome neuf à chaque fois) n'avait **jamais de cache** : il voyait toujours la
dernière version. C'est le trou du test, pas du code.

**Trois corrections structurelles.**
1. **`spk-shell.js` passe en réseau d'abord**, avec le HTML et le CSS. Tout ce
   qui porte le comportement est donc servi à jour dès qu'il y a du réseau ; le
   cache ne sert qu'en repli hors ligne. Le commentaire d'en-tête du SW
   promettait déjà ça — le code ne le faisait pas.
2. **`caches.addAll(SHELL)` est remplacé par une mise en cache entrée par
   entrée.** `addAll` est **tout ou rien** : si une seule des 17 entrées
   manque (une police pas encore publiée), l'installation du SW **échoue**, le
   nouveau SW ne prend jamais la main, et l'ancien continue de servir
   l'ancien shell. Même piège, en plus sournois.
3. **Mise à jour à chaud explicite** : le SW est enregistré avec
   `updateViaCache: "none"`, une vérification toutes les 60 s et à chaque
   retour sur l'onglet, et — filet de sécurité — la page compare la version
   qu'elle a chargée à celle qui est servie : si elles diffèrent, les caches
   sont purgés et la page se recharge. Le SW signale aussi la prise de main
   aux pages ouvertes.

**Ce qu'il fallait tester.** Pas « la version est-elle bonne sur une URL
publique » — c'est vrai et ça ne prouve rien. Il fallait **un profil qui a
déjà visité le site** (donc avec un cache et un SW actif), déployé par-dessus,
puis rechargé. Fait : le profil avait le cache `v5` avec l'ancien shell ; après
le déploiement, le cache est passé à `v6` **seul**, la version servie est
4.100.2, et le bouton **Retour** reste affiché avec un dialogue ouvert sur le
Plan.

## [4.100.1] — 2026-10-20 · Le bouton Retour ne disparaît plus quand un dialogue se pose

**Le défaut, vu par Benjamin.** « Dans le plan de conversion, quand on lit un
classeur, le bouton Retour disparaît. »

**La cause.** La lecture d'un classeur appelle `dialogueAlerte` (Plan de
conversion, ligne ~16307) : « Consommations 2025 lues ». Un dialogue ouvre
`dialogPanel`, qui est un `.panel` **sans** `panel-large`. Or la coque
calculait l'état d'espace de travail ainsi : un espace est ouvert si un
`.panel-large` est visible, **et** si aucun petit `.panel` ne l'est. Le
dialogue comptait donc comme un petit panneau → l'espace était considéré
fermé → le bouton **Retour disparaissait** au milieu du Plan, et le rail
redevenait « non repliable » alors que le Plan était toujours ouvert derrière.

Mesuré : Plan ouvert → retour visible ; Plan + dialogue → **retour
disparu** ; dialogue fermé → retour revenu. Le bouton partait donc et
revenait tout seul, au rythme d'un message.

**La correction.** Un dialogue, une recherche ou l'annotation d'une photo se
posent **par-dessus** un espace de travail : ils ne le remplacent pas. Seuls
les vrais petits panneaux (Options, Import, Nouveau projet…) le remplacent.
La coque distingue désormais les deux, et un vrai petit panneau opened par
-dessus un dialogue continue d'être pris en compte (le balayage porte sur
**tous** les petits panneaux, pas sur le premier : dans le document, le
dialogue précède souvent le vrai panneau).

**Vérifié par la mesure** : Plan ouvert → retour visible · Plan + dialogue →
**retour visible** (le défaut) · dialogue fermé → retour visible · Plan +
Options → retour masqué (le vrai panneau masque toujours, comme avant) ·
tout fermé → retour masqué. Porte anti-régression `bouton retour 4.100.1`
(3 points), **3 contre-regards injectés, 3 détectés**. Harnais **583/0**.

## [4.99.0] — 2026-10-20 · Le suivi partagé est débranché sur l'adresse de dev

**La demande.** Benjamin : « si j'ai bien compris le cloud est branché sur la
branche dev alors oui on le débranche ». Il a bien compris — avec une nuance
que le tour a corrigée : le cloud n'est pas branché sur une *branche* git, il
est branché sur le **projet Supabase** dont la clé anon est dans le fichier
livré. Dev et prod servaient donc le MÊME projet
(`xlpfwvipdmgslwpbbfxs`, vérifié dans le code servi des deux côtés). Conséquence
réelle : un poste qui ouvre l'URL de dev et y saisit dépose son état dans le
cloud de la **prod**.

**Où la coupure est posée, et pourquoi là.** Dans le **code livré**, pas dans
une configuration de poste : c'est la seule façon que « le dev ne touche plus
le cloud » soit vrai pour tout le monde, y compris pour un lien de dev envoyé
à Matis ou ouvert sur un poste qu'on ne contrôle pas. Un réglage par poste
laisserait la faille ouverte exactement là où elle est dangereuse.

Le test porte sur le nom d'hôte servi :
`CLOUD_ECRITURE_AUTORISEE = !/^suivi-optimisation-projet\.surge\.sh$/.test(location.hostname)`.
L'adresse de prod n'est **pas** dans la liste : le cloud de Matis continue de
marcher exactement comme avant.

**Ce qui est coupé (six points d'écriture, tous vérifiés) :**
1. `cloudEcrireEtat` — le dépôt de l'état (PATCH/POST sur `etat`) ;
2. `cloudPhotoEnvoyer` — l'envoi de photo dans le bucket ;
3. `cloudArchiverLeCloudActuel` — l'archive (POST sur `etat_historique`) ;
4. `cloudPhotoSupprimer` — le retrait d'une photo du bucket (DELETE) ;
5. `cloudConnexion` — on ne se connecte plus (inutile de demander un mot de
   passe pour un dépôt refusé) ;
6. `cloudSync` — le cycle sort en tête : sans ce point, la boucle périodique
   (90 s) continuerait de **lire** le cloud de la prod et pourrait y **fusionner**
   l'état de Matis par surprise, sans que personne l'ait demandé. C'était le
   risque le plus sournois : la coupure d'écriture ne suffisait pas.

La lecture seule (consulter ce que le cloud contient) est coupée aussi, par le
point 6 : sur dev, l'outil ne touche pas du tout au cloud.

**Ce qui reste visible.** Un débranchement muet serait pire que le problème :
la pastille du pied de page affiche « ☁ débranché » (au lieu de « ☁ à jour »)
et le panneau Options → Cloud annonce la règle **avant** le formulaire de
connexion. L'utilisateur sait que sa saisie reste locale.

**La porte.** Une porte hors-suite lit le fichier réel et vérifie les 11
points : les six coupures, le test d'hôte, la pastille, le panneau, et surtout
que la **prod n'est pas bloquée** et que le poste local non plus (une coupure
inconditionnelle aurait cassé Matis). Contre-regard à faire.

**Le harnais.** Le stub `location` ne portait pas de `hostname` : le test
d'hôte passait par accident (`undefined` ne correspond à aucun nom) et la
branche « débranché » n'était jamais exercée en node. Le stub porte maintenant
explicitement l'hôte de la **production** — le harnais vérifie donc le chemin
normal — et la porte vérifie le chemin « débranché ».

## [4.98.0] — 2026-10-20 · Les tuiles s'emmêlent plus, l'aide se consulte

**La demande.** Reprise de la session desktop après 3 jours : « on y va », puis
la validation du topo Pareto (le fichier corrigé de Matis n'est toujours pas
arrivé — le fichier du 20/10 est identique à celui du 14/10, 0 différence).
En ouvrant l'outil pour vérifier l'écran, deux défauts **visibles** sont
apparus, que ni les tests ni le journal ne voyaient.

**Défaut 1 — le libellé photo recouvre le texte voisin.** Dans les tuiles de
l'accueil, sur les lignes sans référence (HESSAPP, EMAG 3…), le libellé
« PHOTO MACHINE À FOURNIR » en majuscules 7,5 px demandait **4 lignes** dans un
cadre de 56 × 42 px. Le texte en sortait et passait sur « aucune référence
déclarée » : les deux devenaient illisibles, superposés. Reproductible en
1440 px comme en 900 px.

La cause n'était pas la taille du cadre mais la longueur du texte. Le cadre
reste (l'emplacement photo est attendu de Matis, spec C5 §1.4) ; le libellé
devient **« photo à fournir »** (2 lignes, lisible à 8 px), et le cadre passe
en `overflow:hidden` — un texte qui déborde ne peut plus recouvrir son voisin,
même si le libellé change encore. La formulation complète reste dans le
`title` (survol) : rien ne se perd.

**Défaut 2 — l'aide flotte en permanence à côté d'une action.** Le cahier UX
`CAHIER_DES_CHARGES_UX_REFONTE.md` §3.5 : « le texte explicatif à côté de
« + Créer un projet » passe en info-bulle ou dans le panneau, pas affiché en
permanence en corps de texte flottant à côté d'un bouton d'action. » C'était
fait pour `.pj-aide` (ligne 10 245) et pas fait. L'aide se **consulte** désormais :
un bouton (i) l'ouvre, le texte est masqué par défaut. Rien n'est perdu — le
texte est identique, il est simplement consulté au lieu d'être subi. Les deux
autres occurrences de la même phrase vivent dans des **panneaux modaux** (création
et fiche projet) : le §3.5 vise l'affichage permanent à côté d'une action, pas
le texte d'un panneau qu'on a ouvert exprès — elles sont laissées.

**Les portes.** Deux portes hors-suite **lisent le fichier réel** :
- `tuile 4.98` : `.al-photo` porte `overflow:hidden`, sa taille de police est
  ≥ 8 px, le libellé long a disparu, le libellé court est présent ;
- `aide 4.98` : le bouton d'aide existe, le texte porte `hidden`, le bouton est
  relié.

Un test `runTests` a été adapté (il exigeait l'ancien libellé) et un second
ajouté : le libellé long ne doit plus revenir.

## [4.97.2] — 2026-10-17 · Fin du défilement horizontal sur mobile

**La demande.** Suite de la session UI : le débord horizontal à 420 px
identifié au lot 5 (préexistant), puis les tuiles d'accueil.

**Diagnostic précis.** Le débord document venait du bloc d'en-tête :
`.hd-left` (logo + eyebrow + h1) en `flex` sans `min-width:0` ni `wrap` —
l'eyebrow « parc usinage sept-fons · lignes haute cadence » (nbsp) ne
cassait pas et forçait ~105 px de largeur en trop. Les tables `mt-tbl`
(900 px) n'étaient PAS en cause : déjà dans `.tbl-wrap{overflow-x:auto}`.

**Le correctif.** `.hd-left` gagne `flex-wrap:wrap; min-width:0` ;
eyebrow et h1 en `overflow-wrap:break-word` ; le logo `max-width:40vw`.
Vérifié au viewport étroit : plus AUCUN élément ne dépasse hors des
conteneurs scrollables (`scrollWidth` 495 ≤ 500). Bureau inchangé
(harnais 582/0, `node --check` 5/5).

## [4.97.1] — 2026-10-17 · La barre d'outils tient sur une ligne

**La demande.** Benjamin : « la barre a trop de fonctions affichées, sur
2 lignes tellement les pictos sont gros et moches — réduis et rends beau ».

**Mesuré avant.** 180 px de haut, 3 rangées ; boutons de 131 à 188 px de
large ; icônes 15 px. Après : **62 px, une seule ligne** (46 px de boutons).

**Le lot.** Icônes 15→13 px, trait 1.6→1.7 (plus net à petite taille),
padding boutons 8/14→5/10, texte 13→12.5 px, gaps serrés (16/8/8→8/5/4).
Les cinq écrans deviennent un **segmented control** (boutons collés, un
contour pour le groupe — le geste Apple pour une navigation groupée ;
l'onglet actif garde son souligné rouge). Libellés raccourcis (Tableau de
bord→Tableau, Vue de synthèse→Synthèse, Classeur Matis→Matis, Carte
atelier→Atelier, + Ajouter un scénario→+ Scénario ; le title complet reste
au survol). Exporter / Importer / Verrouiller passent en **icône seule**
(actions rares, tooltip complet). Le `#moreBtn` (•••) prend une largeur
fixe 31 px.

**Piège rencontré** : le décompte de largeur tenait (33 px de marge) mais
le menu ••• wrappait encore — un parent `div.toolbar-more-wrap` suivait
une largeur fantôme de 77 px (box-sizing + inline-flex). Contraint à
31 px, plus 4 px gagnés sur le padding du groupe écrans : tout tient.

**Non-régression vérifiée** : harnais 582/0, `node --check` 5/5, capture
visuelle validée (une ligne, alignement médian, icônes fines, aucun
chevauchement). Mobile 420 px : boutons 44 px tactiles, wraps attendus ;
le débord horizontal constaté vient de `.hd` et d'une table (préexistant
sur 4.97.0, vérifié au stash — hors périmètre de ce lot).

## [4.97.0] — 2026-10-16 · UI lot 4 « signature Apple » : la barre en verre

**La demande.** Benjamin : « rendre l'outil parfait et beau, genre Apple ou
Tesla ». Décisions actées : light par défaut (pas de dark-first), angles
3 px atelier conservés, livraison directe en prod après vérification.

**Le diagnostic avant d'écrire.** Les polices n'étaient PAS le problème
(Roboto + Manrope + IBM Plex Mono embarquées, tracking négatif sur titres,
tailles phares 20-40 px en place). Les vrais écarts mesurés : 23 valeurs
d'ombre héritées de 40 versions, zéro `backdrop-filter` dans le fichier,
et un mouvement 120 ms qui lit « réactif mais sec ».

**Le lot.** (1) `.toolbar` devient `position:sticky` : transparente en haut
de page, verre (`blur(14px) saturate(1.4)` + fond 78 %) dès qu'on défile —
classe `.is-sticky` posée par un écouteur `scroll` passif unique. Fallback
`@supports not` = fond plein ; `@media print` = statique et opaque. Le verre
ne s'applique qu'à cette barre, jamais aux surfaces de travail. (2) Motion
120 → **180 ms**, courbe `cubic-bezier(.4,0,.2,1)` — la respiration Apple.
(3) Ombres repliées sur deux étages : `--shadow-card` (repos, inchangé) +
nouveau `--shadow-hover` (survol). Les hovers de cartes/boutons qui
répliquaient l'ombre en dur passent sur le token ; focus rings, insets
d'état, ombres d'accent et lightbox restent (légitimes). Restent en dur :
`0 1px 3px` du canvas d'annotation et `0 12px 40px` de la lightbox (depth
réelle, pas un état de carte).

**Vérification du verre.** Headless + virtual-time gèle la transition
`background` à mi-course (computed style « transparent » alors que la
cascade est correcte) — contre-vérifié SANS transition : `color(srgb 0.91
0.92 0.93 / 0.78)` servi, `backdrop-filter:blur(14px) saturate(1.4)` actif,
`top:0` au scroll. Capture scrollée : barre collée, boutons présents.

Vérifié : harnais 582/0, `node --check` 5/5 blocs.

## [4.96.1] — 2026-10-16 · UI lots 2+3 : le mouvement répare, l'accent se voit

**La demande.** Même tour que le lot 1 : « monocouleur, polices fades,
boutons mal proportionnés ». Les lots 2 et 3 se rejoignent parce que la
mesure a révélé que le mouvement ÉTAIT le problème de « fade ».

**Le défaut trouvé (lot 2, mouvement).** Neuf déclarations `transition:` et
une `animation:` portaient la syntaxe **invalide** `.var(--motion)` (un point
devant `var()`). Le parser CSS rejette la déclaration entière : le hover
conçu pour les boutons (lift −1px + ombre, v4.70) **ne s'est jamais animé**.
Corrigé partout (` .var(--motion)` → ` var(--motion)`, 20 occurrences) —
les hovers conçus fonctionnent enfin, sans rien redessiner.

**Le lot 3 (hiérarchie).** Socle de mouvement commun pour les surfaces qui
n'avaient aucune transition (`ca-tuile`, `scenario`, `essai-card`/`outil-carte`
> summary) : mêmes 120 ms, même `--ease`. Hover lift + ombre aligné sur ce que
`pj-carte`/`tab-card` avaient déjà. Gain annuel acté (`.ca-acte`) passe en
gras — c'est le chiffre phare de chaque ligne, il se voit avant le reste.
`prefers-reduced-motion: reduce` tombe tout le socle (transition et lift).

**Ce qui a été regardé et REFUSÉ (honnêteté du diagnostic) :** les 19
`border-radius:999px` sont des pastilles de statut et micro-badges (pill =
badge, légitime), pas des boutons ; les 42 styles `button.*` locaux partagent
tous la règle globale — une classe `.btn` supplémentaire n'aurait rien changé
à l'écran. Les proportions de boutons (44px tactile, paddings) étaient déjà
cohérentes. Le « mal proportionné » perçu était la conséquence des pop-ups
520px (lot 1) et de l'absence de mouvement (ce lot), pas des géométries.

Vérifié : harnais 582/0, `node --check` 4/4, `outils/verif_lot23.js` 5/5
(incl. zéro `.var(` restant), capture headless identique au repos.

**Déploiement (ordre de Benjamin, même tour).** `surge --domain
suivi-optimisation-septfons.surge.sh ./` — Success! ; vérifié : HTTP 200,
md5 `dc5fe0e2…` identique octet pour octet au local,
`TOOL_VERSION = "4.96.1"` servi, service-worker 200, manifest 200.

## [4.96.0] — 2026-10-16 · UI lot 1 : les panneaux reprennent leur vraie taille

**La demande.** Benjamin : « l'interface est trop monocouleur, les polices
trop fades, certains boutons sont mal proportionnés, les fenêtres pop-up
trop petites et peu ergonomiques ». Direction actée : renforcement de la
v3.15 (pas de nouveau design system). Premier des trois lots convenus :
le système de panneaux.

**Le défaut trouvé.** `.panel.panel-large` ne posait qu'un
`max-width:1120px` sur une base `.panel` figée à `width:min(520px,…)` — un
`max-width` ne peut pas élargir. Tous les grands panneaux (accueil, tableau
de bord, carte atelier, vue CPP, simulateur, catalogue, plan, Matis) tournaient
réellement à 520 px. La plainte « pop-up trop petites » était un bug, pas un choix.

**Le lot.** Base `.panel` 520 → 560 px (dialogues). `.panel-large` reçoit son
vrai `width:min(1120px, calc(100vw - 32px))`. Titre `h3` sticky en haut du
scroll (marges négatives, le padding du panneau est conservé pour le corps —
aucun HTML restructuré), `.panel-actions` sticky en bas : les boutons Fermer /
Enregistrer restent visibles sans descendre tout le contenu. Exceptions nommées
conservées (annot 880, backlog 920, compare 880).

**Garde-fou ajouté** (build_harness.py) : la porte lit le fichier réel et
échoue si `panel-large` retombe à un `max-width` seul, si la base repasse
sous 540 px, ou si le sticky titre/footer disparaît.

Vérifié : harnais 582/0, `node --check` 4/4 blocs, capture headless avant/après
(tableau de bord 520 → 1120 px, footer collé). Capture d'écran : l'accueil force
le pop-up « Bienvenue » natif qui n'est pas pilotable hors navigateur.

## [4.95.1] — 2026-10-15 · Rattachement des mesures aux logements de la cible

**La demande.** Complément direct du transfert cross-OP (4.95.0) : HESSAPP
OP40 → OP30 disque 302, outils **T5 et T6 identiques** des deux côtés —
« les mesures doivent être rattachées aux logements de l'OP et des outils
cibles (ce sont les mêmes T5 et T6), il ne faut pas que cela crée de
nouveaux outils:logements ».

**Implémentation.** `remapperLogementsEssai(essai, scSource, scCible)` :
l'instantané de l'essai (`params.logements`) porte les ids **et** les clés
humaines (`outilNumero` + `logementNom`) — le pont existe toujours. Clé de
rattachement = `n° d'outil | nom de logement` normalisés (casse/espaces
tolérés). Remappe `params.logements[].outilId/logementId` et
`prelevements[].logementId` vers les logements **existants** de la cible.
**Rien n'est créé** (ni outil, ni logement) ; une clé sans correspondance
reste telle quelle et sort dans `sansCorrespondance`. Les conditions figées
de l'essai (Vc, f, charnière de l'instantané) ne sont pas touchées. Un
logement exclu du suivi (`suivi:false`) est remappé en silence (il est
re-suivable), sans polluer le rapport. Le rapport s'affiche à l'opérateur
après le déplacement (« Mesures rattachées… — N prélèvement(s) remappé(s) » /
« Sans correspondance… »). Appelé depuis `reattribuerEssai`, donc actif sur
tous les transferts (même OP, cross-OP, cross-référence).

Harnais : +4 assertions (remappage avec casse tolérée + conditions intactes +
prélèvements, non-création, rapport, orphelines déclarées, suivi:false).

## [4.95.0] — 2026-10-15 · La réattribution d'essai traverse les OP

**La demande.** Benjamin : sur HESSAPP, une OP40 avait été créée avec Matis
 alors que la machine n'a que OP10/15/20/25 + finition OP30. Un essai vit
 dans cette OP40 et doit rejoindre **l'OP30 du disque 302** (autre
 référence, même machine — outils T5/T6 en simultané) avant que l'OP40 ne
 soit supprimée. Or le sélecteur ⇄ ne proposait que **le même OP**.

**Implémentation.**
- `brancheDeScenario(scenarioId)` : la branche complète (ligne + référence +
  OP) d'un scénario, même parcours résilient que `opContenantScenario`
  (orphelin → null, jamais d'exception).
- `destinationsEssai(scenarioId)` : tous les AUTRES scénarios de la **même
  ligne** (la machine), toutes références et OP confondues. Un essai est une
  campagne physique menée sur une machine : il ne change pas de ligne —
  traverser les OP et les références de sa machine, oui.
- Le dialogue de réattribution groupe les destinations par
  **« Référence › OP »** ; la résolution de la cible balaie tout l'arbre
  (les uids sont uniques). `reattribuerEssai` est resté inchangé : il
  opère sur des objets scénarios, donc le cross-OP et le cross-référence
  marchent tels quels — y compris le voyage des critères de mesure (4.91.1).
- Libellé du bouton mis à jour (« vers n'importe quel scénario de la même
  machine »).

Harnais : +3 assertions (destinations cross-OP/cross-référence sans
soi-même ; transfert entier avec origine lisible et source vidée ;
orphelin sans destination). API : `brancheDeScenario`, `destinationsEssai`.

**Marche à suivre terrain (HESSAPP)** : ouvrir l'essai dans l'OP40 →
⇄ Réattribuer → groupe « 302x26 › OP30 » → le scénario du disque 302
(T5/T6) → Déplacer → vérifier l'essai et ses Ra dans l'OP30 → ensuite
seulement supprimer l'OP40 (les scénarios restants de cette OP seront
perdus — vérifier qu'elle ne porte plus rien d'utile).

## [4.94.0] — 2026-10-15 · Compression des images + dump hebdomadaire du cloud

**La demande.** Avis croisé Hermes/Z Code après la migration 4.93.0 : le
bucket photos et les pièces jointes étaient les derniers postes de
consommation d'egress non maîtrisés, et aucune sauvegarde froide des
données cloud n'existait (la table `reports` du Field App ne vit QUE dans
Supabase).

**Compression des images (côté client, avant toute écriture) :**
- Pièces jointes images (`attacherPieceJointe` — plan de l'outil, photos
  de fiche) : passées dans `compressImageFile` (1600 px / 82 %) avant la
  règle de stockage. Extension et mime basculent en .jpg / image/jpeg ; un
  échec de compression retombe sur le fichier brut (jamais de perte sèche).
  Les PDF ne sont pas touchés.
- Photos d'essai : le seuil dépend désormais du stockage — dossier local
  garde 1600 px / 82 % (qualité rapport, zéro egress), cloud passe à
  1280 px / 75 % (une photo cloud est retéléchargée par l'autre poste à
  chaque consultation hors cache).

**Dump hebdomadaire (hors app, machine Benjamin) :**
- `SPK-Backups/supabase-dumps/dump_supabase.py` : via l'API de management
  (token `~/.supabase/access-token`, aucun secret dans les dumps), exporte
  TOUTES les tables du schéma public (etat, etat_historique, reports,
  activity_log, zya_*) en JSON daté, vérifie la validité, rétention 8
  versions, log `dump_log.txt`.
- Automatisation Z Code : tous les lundis 07:00, premier run testé le
  15/10 (17 rapports Field App sauvés, 312 ko).
- Restauration : le schéma est régénérable (DDL en 4.93.0) ; les données se
  réinjectent depuis les JSON (`json_agg` → INSERT).

## [4.93.0] — 2026-10-15 · Migration cloud : suivi-septfons → spk-field-app-plus

**Ce qui s'est passé.** Le projet Supabase « suivi-septfons »
(`cxjfyaorkkxemjnollnj`) a disparu du DNS après sa restriction de quota :
purge côté Supabase, données cloud perdues. Les données de référence restent
les copies locales + exports (fusion propre v5 du 13/10, rev426).

**La migration (faite par Z Code via l'API de management, schéma reconstruit
depuis le code de synchro de l'outil) :**
- `etat` (id=1, `donnees` jsonb, `modifie_par`, `modifie_le` par trigger
  before-update), `etat_historique` (identité, trim 20 versions par trigger
  after-insert), RLS activé + policies `authenticated` (all), GRANT
  select/insert/update/delete — modèle identique à l'audit RLS d'origine.
- Bucket privé `photos` + 4 policies `authenticated` (select/insert/update/
  delete).
- `bilan_economique.html` : `CLOUD_URL`/`CLOUD_KEY` re-pointés vers
  `xlpfwvipdmgslwpbbfxs` (projet `spk-field-app-plus`, qui héberge déjà
  l'app Fellow — tables séparées, aucune collision).

**Points d'attention :**
- Le projet hôte est LUI AUSSI sous restriction `exceed_egress_quota` (REST
  en 402) : la synchro restera « cloud injoignable » jusqu'à la levée du
  blocage (dashboard → levée des spend caps ou attente de la réinitialisation
  du cycle de facturation, projet créé le 20/07).
- Comptes Benjamin/Matis à recréer dans le dashboard (Authentication → Users) ;
  le dépôt initial repasse par le rituel « Déposer ce suivi » (Matis en
  premier).
- Le signup du projet hôte est ouvert (2 comptes de test
  `@production-fellow.com` existent) — ouvrir le cloisonnement RLS
  (liste d'emails) si ces comptes ne doivent pas voir le suivi.

## [4.92.0] — 2026-10-14 · La base économique : consommations annuelles 2025 réelles

**La demande.** Benjamin livre le fichier officiel (« Pareto conso annuelles
2025.xlsx ») : « ce sera la base de calcul pour le plan de conversion et
données économiques » — et veut un visuel qui montre **immédiatement** les
économies quand on travaille sur le **prix** ou sur la **charnière**.

**Ce que contient le fichier.** Quatre tableaux croisés posés côte à côte
(A/B, E/F, I/J, M/N) : « Étiquettes de lignes / **Somme de Cout** » — un coût
annuel 2025 en € par article et par poste (PCI 4/5, WEISSER 1/2, OP 10→40,
HESSAPP), sections empilées verticalement, avec ou sans « Total général » entre
elles ; plus un bloc de valeurs collées **sans entête** à droite (T/U), qui
répète des postes déjà comptés.

**Implémentation.**
- **Parseur** `conso2025DepuisFeuille` : repère chaque paire de colonnes
  « Étiquettes/Somme de Cout », ouvre une section au vocabulaire poste
  (PCI n, WEISSER n, OP n, EMAG n, HESSAPP), somme les articles par poste.
  Un bloc sans entête n'est **jamais** parsé (aucun double compte). Lecteur
  `conso2025LireClasseur` (.xlsx/.xlsm, lecture locale).
- **Persistance** : `conso2025` voyage dans le suivi (payload, export, import,
  cloud) — c'est LA base, pas un état de session. Normalisée au chargement.
  Import : l'entrant gagne en bloc (mélanger deux fichiers créerait des
  recoupements). Déclarée **avant `loadAll()`** (piège TDZ documenté).
- **Plan** : troisième source « **annuelle 2025** », devenue le défaut de
  session dès que la base existe. Les lignes viennent de la base réelle
  (triées par coût décroissant — le pareto pilote la lecture), rejoints par le
  prix du catalogue puis des logements. Cases à cocher par poste : Benjamin
  tranche le périmètre (vue OP vs vue machine peuvent se recouper).
- **Les deux leviers, en €** : `planCoutCible = coût 2025 × (100/vie %) ×
  (prix cible / prix actuel)`. Prix seul, **charnière seule** (prix final =
  prix actuel — la vie seule chiffre son gain), ou combinés. Un article sans
  prix connu (embouts...) reste dans la base mais n'est **jamais simulé en
  silence** (gain null).
- **Le visuel** : par ligne, barre grise (coût 2025) face à barre verte
  (coût simulé, rouge si la combinaison coûte plus cher) + gain €/an et % ;
  total en tête (« Coût 2025 → simulé − X €/an (P %), N articles simulés »).
  Recalcul **à chaque frappe** (`majEcoPlan`, zéro re-render), largeurs
  normalisées sur le coût max du tableau.
- **Correctif au passage** : les réglages globaux du Plan (prix SPK défaut,
  durée de vie SPK, semaines/an) étaient **affichés sans aucun listener** depuis
  la 4.90 — câblés, et le levier vie global pilote le visuel en direct.

Harnais : +9 assertions (parseur multi-pivots + bloc ignoré, normalisation,
source 2025 dans planLignes, levier prix / charnière seule / combiné, article
hors simulation, garde-fous planCoutCible). API exportée pour le diagnostic.

## [4.91.1] — 2026-10-14 · Retour terrain : les Ra « perdues » au transfert d'essai

**Cause.** Les VALEURS Ra vivent dans `prelevement.valeurs[critere.id][axe]`
(mesures de l'essai), mais la DÉFINITION du critère — label, borne maxi,
axes I/E — vit sur le scénario (`sc.criteresSup`). `reattribuerEssai` déplace
l'essai entier, donc les valeurs référencent l'ID du critère du scénario
d'origine ; sans ce critère, le scénario cible n'a pas de colonne et n'évalue
rien : les Ra du PCI5 devenaient invisibles en arrivant sur « Classeur Matis ».
**Aucune donnée n'avait été supprimée** — elles dormaient dans les
prélèvements.

**Correctif.** `reattribuerEssai` collecte les IDs de critères utilisés par les
prélèvements de l'essai et copie les définitions manquantes depuis le scénario
source (copie profonde des axes, jamais de doublon par id). Si la source ne
connaît plus le critère, reconstruction depuis les axes réellement mesurés,
bornes vides — on n'invente pas une limite. Les mesures restent évaluées
contre leurs bornes d'origine, jamais contre celles d'un critère homonyme de
la cible. Le dialogue de réattribution le dit désormais.

**Réparation d'un essai déjà transféré** (procédure, pas de code) : les
critères d'un essai déjà déplacé avant le correctif se rattachent par un
aller-retour — réattribuer vers le scénario d'origine, puis vers la
destination — **avant** de supprimer le scénario d'origine (sinon les bornes
sont perdues, seuls les axes sont reconstruits).

Harnais : +4 assertions (voyage du critère avec bornes/axes/valeurs, copie
profonde, pas de doublon par id, reconstruction depuis les axes vus).

## [4.91.0] — 2026-10-14 · Retours terrain Benjamin (4 blocs bloquants)

**Quatre gestes qui ne répondaient pas, réparés et couverts par tests.**
Chacun reproduit au navigateur avant correction (`http.server` + jeu
d'exemple), chacun re-testé après.

- **⇄ Réattribuer un essai** : `ReferenceError: op is not defined` à chaque
  clic — le handler lisait une variable `op` inexistante dans sa portée
  (`attachDetailHandlers`). Nouveau helper `opContenantScenario(scenarioId)`
  qui retrouve l'OP dans l'arbre (null si orphelin, jamais d'exception),
  repli `getActiveOp()`.
- **Plein écran (accueil, Plan, Simulateur, Catalogue)** : le panneau passait
  `simul-maxi` mais restait décalé de `translate(-50%,-50%)` (constat : rect à
  x:-560 y:-360 — un quart de l'accueil visible) ET `max-width:1120px` de
  `.panel-large`, posé plus tard dans la feuille à même spécificité, écrasait
  `max-width:none`. Correctif : règle `.panel.simul-maxi.simul-maxi` en fin de
  head (spécificité triple), `transform:none; inset:0; width:100vw…`.
  **Sortie du plein écran, second volet du retour** : Échap, « Fermer » ou le
  clic sur le fond laissaient la classe `.simul-maxi` collée au panneau (Échap
  sort du plein écran natif sans prévenir la page — aucun écouteur
  `fullscreenchange`). La réouverture repartait plein écran, désynchronisée de
  son bouton reconstruit (« ⛶ Plein écran » affiché alors qu'il EST maxi) :
  « obligé de la fermer pour ouvrir à nouveau », qui ne réparait rien.
  Correctif : `poserMaxi`/`quitterMaxi`/`quitterMaxiPartout` — un seul état,
  resynchronisé sur TOUS les chemins de sortie (bouton, Échap, Fermer, fond,
  sortie native), vérifié au navigateur sur chaque chemin.
- **Double clic pour saisir** : le render différé de v4.17 (mouseup) répare les
  clics sur boutons mais remplaçait quand même les nœuds après le focus — le
  focus tombait sur body, il fallait recliquer. `render()` mémorise maintenant
  l'élément focalisé (signature tag + `data-*`/id), rend le focus et le curseur
  après reconstruction, et ne touche à rien si le focus a survécu.
- **Suggestion de plaquettes** : sur les données réelles, le catalogue n'a
  JAMAIS existé (aucun export ne porte la clé) — la suggestion v4.89 était un
  no-op silencieux ; et même générée, `catalogueSeed()` jetait arêtes et
  charnière (`aretes:""`, `ddv:""`), donc la promesse « remplit prix, arêtes,
  durée de vie » ne pouvait jamais se réaliser que pour le prix. Correctifs :
  (1) repli `suggestionDepuisArbre(mabec, iso)` — lecture seule de l'arbre,
  valeurs modales, branché après le catalogue dans `writeFieldValue` ;
  (2) `catalogueSeed()` capture arêtes et charnière modales.
  209/264 logements du suivi réel portent un MABEC : la suggestion devient
  opérante sans aucune étape préalable.

### Tests
- Harnais : +6 assertions (opContenantScenario, suggestionDepuisArbre
  MABEC/ISO/inconnu, remplissage logement vierge, non-écrasement du saisi à la
  main, catalogueSeed arêtes+DDV). `build_harness.py` exporte les trois
  nouvelles fonctions.
- Navigateur : clic Réattribuer (plus d'erreur, dialogue ouvert), plein écran
  accueil/Plan (rect = viewport), navigation Vc→f sans perte de focus,
  suggestion MABEC avec catalogue vide sur jeu réel.

## [4.90.0] — 2026-10-14 · Tour 73

**Les retours de la revue extérieure, appliqués.** Claude Code (version
gratuite, par dossier extrait) a lu les écrans critiques et rendu 8
directives priorisées. Les trois lots sont appliqués, les décisions
déléguées sont prises.

### Lot 1 — P7 (bugs visibles) + P6 (plancher de lisibilité)
- `data-plan` **échappé** (un MABEC importé avec un guillemet ne casse plus la ligne) ;
- le gain affiche le **bon signe** (négatif = + en rouge, jamais « − −X ») ;
- les **styles inline du Plan passent en classes** (`.simul-iso`, token
  `--ink-soft` ≥ 4,5:1) — le plein écran les corrige désormais vraiment ;
- **plancher de tailles** : `.os-sim` 9,5 → 11 px, `.status-badge` 10,5 → 11,5 px,
  labels d'accueil 11 → 12 px ;
- **le bloc Cadence quitte l'accueil** (jamais mesuré — on ne projette pas un
  tiret) et les **boutons suivent l'ordre du récit** : Catalogue → Plan →
  Simulateur.

### Lot 2 — P3 (l'honnêteté du Plan) + P2 (une seule base)
- **l'hypothèse de durée de vie est affichée et réglable** (« Durée de vie SPK :
  X % de l'actuelle ») — le gain = plaquettes/an × écart de prix, avec la
  cible qui dure X % de l'actuelle, donc il en faut plus ;
- **le seuil de neutralité** sur chaque ligne : la durée de vie minimale de la
  cible pour ne pas perdre — la réponse directe à « moins cher mais ça s'use
  plus vite » ;
- **le prix suggéré (5 €) sort du code** : réglage « Prix SPK défaut » dans le
  panneau — changer le prix change toutes les suggestions d'un coup ;
- **la case « Confirmé »** : une ligne dont le prix n'est pas confirmé reste du
  potentiel (le gain n'apparaît pas) — le total ne compte que le confirmé ;
- **le Simulateur partage le basculeur du Plan** : une seule base de
  consommation (théorique / réelle extrapolée) sur tous les écrans ; le réel
  est alloué au prorata du théorique entre les usages d'un article, étiqueté ;
- **les semaines/an sont éditables** (52 par défaut, borné 1-52) — la
  constante était codée en dur dans le basculeur.

### Lot 3 — P4 (dernier export) + P5 (atelier)
- **l'accueil affiche la date du dernier export** (« jamais exporté » nommé) ;
- **l'usure plaquette passe en pastilles** (— / OK / Limite / À changer) — le
  select natif demandait deux taps avec des gants ;
- **la conformité s'affiche EN DIRECT à la frappe** (✓ / ⚠ sous le champ),
  avant même d'enregistrer ;
- **les champs battement sont bornés** (0 à 10× la tolérance) — un 12 tapé pour
  0,012 est bloqué à la saisie ;
- **le message de charnière tient en 8 mots** — la version précédente était
  une phrase de jargon à 17 px.

### P1 — l'audit du secret K (fait immédiatement)
Claude avait vu juste : l'aide de l'outil affichait la formule K, ses points
de production et les angles validés. Retiré (4.89.1, déployé prod sur ordre),
et la porte hors-suite du harnais l'interdit définitivement.

### P8 — la décision (déléguée par Benjamin)
**Le monolithe `bilan_economique.html` est l'outil canonique.** `proto/`,
`projet3/` et `2resume/` restent dans le dépôt comme archives de recherche,
hors périmètre de déploiement. Le découpage par assembleur (calcul pur, puis
CSS/documents, puis cloud — chaque étape avec sortie identique à l'octet) est
en file, pas engagé.

### Le tour des CRLF
Le fichier portait **19 719 fins CRLF** qui faisaient échouer la moitié des
ancres de patch. Normalisé LF une fois pour toutes ; `build_harness.py`
réparé (le même mal : `\r\r` cassait les continuations Python). Tous les
patchs futurs passent par des fichiers et une normalisation en tête.

### Vérification
- 521 → **552 tests** (5 suggestion + 1 non-confirmée + 6 CSS/portes) ;
- contre-regards : confirmation sautée → **vue** au centime près ; potentiel
  compté comme promesse → **vue** ; restauration par copie, empreinte
  identique à chaque fois.

## [4.89.0] — 2026-10-14 · Tour 72

**L'autocomplete du catalogue à la saisie — le dernier morceau du socle
commercial.** Taper un MABEC ou un ISO dans un logement propose les articles
du catalogue et remplit d'un clic.

### Ajouté
- **datalists natifs** (`catMabec`, `catIso`) : zéro framework, la règle
  maison ; alimentés depuis le catalogue au démarrage, à l'ouverture du
  panneau 📚 et après chaque changement du catalogue ;
- **`appliquerSuggestionCatalogue()`** (pure) : un MABEC tapé (même en
  minuscule) remplit **codeArticle et prix TOUJOURS** (un MABEC = un prix —
  décision Benjamin), l'**ISO, les arêtes et la DDV seulement si vides** —
  ce qui est saisi à la main n'est jamais écrasé ;
- **`catalogueParIso()`** : recherche par désignation ISO, insensible à la
  casse et aux espaces, multi-ISO gérée (le séparateur « | » du seed) ;
- 5 tests.

### Le contre-regard qui a renforcé le test
La porte initiale comparait un logement DÉJÀ aux valeurs du catalogue —
aveugle par construction. Renforcée : un ISO saisi à la main DIFFÉRENT doit
rester intact. Faute injectée (garde « si vide » sautée) → **vue** (l'ISO
manuel écrasé) → restaurée par copie, empreinte identique. 521 → **551/551
verts** depuis la 4.86.

## [4.88.0] — 2026-10-14 · Tour 71

**Le basculeur de consommation — theorique vs REELLE.** Benjamin, en voyant
les quantites du Plan : « j'ai de tres gros doutes sur tes quantites de
plaquettes annuelles ». Il a raison : elles sont theoriques (production /
(aretes x DDV classeur)), et l'historique de ses propres classeurs dit un
reel ~7,5 fois plus gros (867 000 EUR/an contre 115 469). Le Plan peut
desormais basculer sur la consommation REELLE.

### Ajoute
- **basculeur dans le Plan de conversion** : « theorie » ou « REELLE
  extrapolée » — la reelle lit les feuilles « Pareto conso » de SES classeurs
  (lecture locale, constitution 4.2), une semaine de consommation reelle par
  article, x 52 ;
- **consoDepuisFeuille()** (pure) : parse les sections EMAG n / PCI n /
  HESSAPP, cumule un article vu sur plusieurs lignes, **refuse un pareto de
  COUT** (jamais pris pour des quantites) et cherche la ligne d'en-tetes ;
- **honnetete integree** : en mode reel, un article SANS consommation lue
  PERD son gain (affiche « pas de conso reelle lue ») — jamais complete en
  silence (§3.5) ; l'avertissement « une semaine x 52, regime suppose
  constant » est affiche ; l'export CSV porte le mode utilise ;
- **consoReelle est un etat de session** (comme la lecture Classeur Matis) :
  jamais ecrit dans le suivi, a relire par session ;
- 5 tests : parseur (sections, cumul multi-lignes), refus du pareto cout,
  gain reel = semaine x 52 x ecart de prix, article sans donnee = gain null,
  retour au theorique exact.

### Verifie
- 542 -> **547 tests** ; contre-regard a venir au prochain tour (la porte
  « le reel retombe sur le theorique » est deja couverte par le test de
  bascule retour) ;
- ecart declare : verrou pris retroactivement (apres l'ecriture), comme le
  tour 70 — la regle des patchs-fichiers est tenue, celle du verrou non.

## [4.87.0] — 2026-10-14 · Tour 70

**Plein écran partout où ça compte.** Retour de Benjamin : « l'affichage de
l'accueil et du plan de conversion sont vraiment trop petits et illisibles ».

### Ajouté
- **plein écran GÉNÉRIQUE** : la règle CSS passe de `#simulPanel` à **tout
  `.panel`** — l'accueil, le Plan de conversion et le Simulateur passent en
  vraie pleine surface (plus de colonne de 1120 px), le mode natif est tenté
  par-dessus (projection) ;
- **polices majorées en mode maxi** : table 16,5 px, titres 22 px, champs 14 px
  — la lecture à distance de réunion ;
- **basculerMaxi()** générique : un bouton ⛶ sur l'accueil (pied) et sur le
  Plan ; le Simulateur délègue au même mécanisme ; Échap rend la main ;
- porte hors-suite étendue : **6 règles** lues dans le fichier réel.

## [4.87.0] — 2026-10-14 · Tour 70

**Plein écran partout où ça compte.** Retour de Benjamin : « l'affichage de
l'accueil et du plan de conversion sont vraiment trop petits et illisibles ».

### Ajouté
- **plein écran GÉNÉRIQUE** : la règle CSS passe de `#simulPanel` à **tout
  `.panel`** — l'accueil, le Plan de conversion et le Simulateur passent en
  vraie pleine surface (plus de colonne de 1120 px), le mode natif est tenté
  par-dessus (projection) ;
- **polices majorées en mode maxi** : table 16,5 px, titres 22 px, champs 14 px
  — la lecture à distance de réunion ;
- **basculerMaxi()** générique : un bouton ⛶ sur l'accueil (pied) et sur le
  Plan ; le Simulateur délègue au même mécanisme ; Échap rend la main ;
- porte hors-suite étendue : **6 règles** lues dans le fichier réel.

## [4.87.0] — 2026-10-14 · Tour 70

**Plein écran partout où ça compte.** Retour de Benjamin : « l'affichage de
l'accueil et du plan de conversion sont vraiment trop petits et illisibles ».

### Ajouté
- **plein écran GÉNÉRIQUE** : la règle CSS passe de `#simulPanel` à **tout
  `.panel`** — l'accueil, le Plan de conversion et le Simulateur passent en
  vraie pleine surface (plus de colonne de 1120 px), le mode natif est tenté
  par-dessus (projection) ;
- **polices majorées en mode maxi** : table 16,5 px, titres 22 px, champs 14 px
  — la lecture à distance de réunion ;
- **basculerMaxi()** générique : un bouton ⛶ sur l'accueil (pied) et sur le
  Plan ; le Simulateur délègue au même mécanisme ; Échap rend la main ;
- porte hors-suite étendue : **6 règles** lues dans le fichier réel.

## [4.87.0] — 2026-10-14 · Tour 70

**Plein écran partout où ça compte.** Retour de Benjamin : « l'affichage de
l'accueil et du plan de conversion sont vraiment trop petits et illisibles ».

### Ajouté
- **plein écran GÉNÉRIQUE** : la règle CSS passe de `#simulPanel` à **tout
  `.panel`** — l'accueil, le Plan de conversion et le Simulateur passent en
  vraie pleine surface (plus de colonne de 1120 px), le mode natif est tenté
  par-dessus (projection) ;
- **polices majorées en mode maxi** : table 16,5 px, titres 22 px, champs 14 px
  — la lecture à distance de réunion ;
- **basculerMaxi()** générique : un bouton ⛶ sur l'accueil (pied) et sur le
  Plan ; le Simulateur délègue au même mécanisme ; Échap rend la main ;
- porte hors-suite étendue : **6 règles** lues dans le fichier réel.

## [4.86.0] — 2026-10-14 · Tour 69

**Le Plan de conversion — le pas-a-pas commercial.** La demande de Benjamin :
montrer a Matis, article par article et au bon moment, ce que vaut le passage
sur les plaquettes SPK — premiere correspondance actee : toute KY3500 1207
(SNMX/CNMX/SNGX/CNGX) = LKT640 a 5 EUR.

### Ajoute
- **Plan de conversion** (pied de l'accueil) : chaque article de production
  avec son prix (du catalogue), sa consommation (EUR/an et plaquettes/an), la
  **cible SPK editable** — auto-suggeree pour les ISO KY3500 (meme geometrie,
  LKT640, 5 EUR) — et le **gain/an = plaquettes/an x ecart de prix** ;
- **les etats step-by-step** : a proposer / proposee / en essai / gagnee —
  poses par Benjamin, ligne par ligne ; **le total de la promesse ne compte
  que les lignes etatees**, le reste reste du potentiel (null, pas un
  chiffre) ;
- **le plan persiste dans le suivi** (payload, loadAll, migration, import
  remplace/fusion) ; **export CSV** pour la reunion.

### Verifie
- 521 -> **542 tests** ; sur la v5 reelle, les lignes KY3500 activees a 5 EUR
  donnent **-21 932 EUR/an** de promesse (le 513 527, geometrie DWG, a un
  prix cible a ajuster a la main — le panneau est editable pour ca) ;
- contre-regard : le potentiel compte comme promesse -> **vu** -> restaure
  par copie, empreinte identique ;
- le tour des echappements (accros assumes, tous vus par le harnais ou
  node --check) : echappements deformes par les heredocs (regex, BOM/CRLF,
  apostrophe), patch sans ecriture, copie perimee. Regle nouvelle : **les
  patchs passent par des fichiers, jamais par des heredocs**.

## [4.85.0] — 2026-10-13 · Tour 68

**📚 Le catalogue plaquettes — le socle de la démarche commerciale.**
Décisions Benjamin actées : **un MABEC = un prix** (Matis vérifie le fichier ;
209 560 = 38 €) ; le fichier d'échange est un **CSV standalone** édité dans
Excel ; les DDV d'essai n'entrent dans le tableau commercial qu'après
validation opérateur (protocole 5×).

### Ajouté
- **le catalogue voyage dans le suivi** : payload, loadAll, migration,
  import « Remplacer » (fait autorité) et « Fusionner » (par MABEC, l'entrant
  gagne) ;
- **🌱 Générer depuis l'outil** : tous les logements regroupés par MABEC, le
  prix le plus **fréquent** retenu (à égalité, le plus élevé), chaque
  divergence **signalée** (pas aplatie) ;
- **⤵/⤴ CSV** : export/import standalone, parseur tolérant (BOM, ligne sep=;,
  titre, décimales point **ou virgule**, champs quotés à la Excel FR, ligne
  d'en-têtes **cherchée**) ;
- **✅ Appliquer les prix aux logements** : propagation avec **rapport**
  avant/après par MABEC — un logement déjà au bon prix n'est pas « touché » ;
- porte de clic + 6 tests (seed, propagation, rapport idempotent,
  aller-retour CSV, virgule décimale, prix illisible signalé).

### Sur les données réelles v5
**25 articles**, **9 à prix divergents** pour Matis (EMBOUT D13,3 :
46,95/50/46,96 ; IM02 137 021 : 7,96/7,12…) ; aller-retour CSV OK. Trouvaille
au passage : le MABEC **IM02 137 021 porte déjà les deux grades** —
`SNMX 120716 T02020 LKT640` **et** `SNMX120716T02020 KY3500` : le switch est
physiquement commencé, la négociation porte sur le prix.

### Le tour des guillemets (accros assumés)
Trois défauts attrapés par le harnais avant livraison : apostrophe française
non échappée dans une chaîne JS (`l'outil`), parseur CSV lisant la ligne de
titre comme en-têtes (l'export ne se ré-importait pas lui-même), split naïf
cassant les champs quotés à virgule (`"7,96"` → prix coupé en deux). Chacun
a son test. 521 → **533 tests** ; contre-regard propagation muette → **vue**.

## [4.84.0] — 2026-10-13 · Tour 67

**Le simulateur sort de l'écran.** Export Excel + plein écran (demande de
Benjamin : « la fenêtre simulateur de prix mérite un export excel et un
affichage plein écran ! »).

### Ajouté
- **⤵ Exporter Excel (CSV)** : les deux tableaux (articles et budget par
  référence) dans un fichier CSV-FR — BOM + `sep=;` en tête, décimales à
  virgule — qui s'ouvre dans Excel sans avertissement ; taux courant et
  articles cochés inclus ; zéro SDK (la règle maison) ; `simulCSV()` pure
  et exportée ;
- **⛶ Plein écran** : le panneau passe par-dessus tout (CSS maxi) et le mode
  natif est tenté par-dessus (réunion projetée) ; Échap rend la main.

### Corrigé — l'accroc assumé du tour
- **le CSS du simulateur n'avait JAMAIS été inséré** : le garde conditionnel
  de la 4.83 avait sauté l'insertion en silence, et le panneau a tourné
  **deux versions non stylé** (4.83.0 et 4.83.1, sur les deux domaines).
  Bloc complet inséré, et une **porte hors-suite** lit désormais le fichier
  réel (4 règles, dont `.simul-maxi`) pour l'empêcher de re-disparaître ;
- la restauration par copie du contre-regard avait rejoué une **copie
  périmée** (la porte honnête du 66 bis était perdue) : réécrite à la main,
  et la leçon est tracée — la copie de contre-regard se reprend APRÈS chaque
  édition.

### Vérification
- 518 → **521 tests** ;
- contre-regard : `sep=;` remplacé → la porte CSV **vue** ; restauration par
  copie fraîche, empreinte identique, 521/521 verts.

## [4.83.1] — 2026-10-13 · Tour 66 bis

**Le simulateur parle le métier.** Demandé par Benjamin dans la foulée de la
4.83.0 : le libellé de la plaquette, et le montant annuel par référence.

### Ajouté
- chaque article du simulateur affiche ses **libellés ISO** (la désignation
  plaquette) sous le code MABEC — un MABEC peut porter plusieurs ISO selon les
  références (constitution 2 ter), ils sont tous listés ;
- **budget outillage annuel par référence** : chaque disque (ligne × référence)
  avec son volume, son €/an et son % du budget — trié par poids.

### Détail qui compte
- la clé de regroupement par référence est **l'ID**, pas le nom : « 268x12 »
  existe sur PCI 4 ET PCI 5 — regrouper par nom aurait mis le coût des deux
  machines sous une seule ligne. Porte de test dédiée ;

### Vérification
- 515 → **518 tests** ;
- contre-regard : clé par nom ré-injectée → **vue** (l'entrée 330x14 rend
  « PCI 4 : null, EMAG 2 : présent » au lieu de l'inverse) → restaurée par
  copie, empreinte identique ;
- deux attentes de tests corrigées AVANT le vert (les réfs sans volume sont
  des usages réels à coût nul : 3 ISO, pas 2) — la leçon Tour 54, encore.

## [4.83.0] — 2026-10-13 · Tour 66

**Deux outils demandés par le terrain.** (1) la réattribution d'essai — révélée
par la v5 : l'essai PCI 5 du matin était né sur la coquille « Process actuel »
et l'outil ne savait pas le déplacer ; (2) le simulateur de baisse de prix —
« comparer des références de plaquettes similaires à plusieurs productions en
envisageant une baisse de prix générale et le calcul d'économies annuelles ».

### Ajouté
- **⇄ Réattribuer** — bouton sur chaque essai : déplacement vers un autre
  scénario du **même OP**, l'essai voyage **entier** (prélèvements, Marposs,
  photos, but, observations) ; `scenarioOrigine` trace le déplacement (§3.5) ;
  backup avant l'acte (« ↺ Restaurer » couvre) ; cas invalides refusés
  (même scénario, essai absent) ; `reattribuerEssai()` pure et exportée ;
- **💰 Simulateur prix** (pied de l'accueil) : `plaquettesCommunes()` agrège
  les logements des scénarios **en production (★)** par **article (MABEC)** à
  travers toutes les lignes ; baisse de prix générale en % ; économie annuelle
  par article et **% global du budget outillage en production** ;
  SIMULATION en toutes lettres, rien n'écrit ; axe outillage seul (2 quater) ;
  les références **sans volume annuel sont hors calcul mais nommées** (§3.5) ;
- portes de clic : simulateur + réattribution.

### Vérification
- 502 → **515 tests** ; sur les données réelles v5 : budget outillage en
  production **115 469 €/an**, Z000 513 527 = 37 716 €/an sur 26 usages et
  **6 machines** ; 9 références sans volume nommées ;
- contre-regard **deux fautes, deux portes** (assert) : réattribution qui
  copie au lieu de déplacer → 2 tests tombent ; simulateur comptant les
  volumes vides → 1 test tombe ; restauration par copie, empreinte identique ;
- un test avait eu tord avant la fonction (3 usages attendus à 2 : la réf
  sans volume est un usage à coût nul, présence réelle) — corrigé côté test.

## [4.82.0] — 2026-10-13 · Tour 65

**La saisie des essais n'exige plus ce qu'on ne mesure pas.** Retours d'usage
de Benjamin depuis l'atelier : (1) « la date des essais ne peut pas se taper
directement il faut faire défiler… depuis l'an 1 » ; (2) « j'ai inter et exter
et droite et gauche à rentrer pour la même référence, ce qui n'est pas
logique ».

### Ajouté
- **pastilles d'axes PAR ESSAI** dans le panneau de saisie atelier : chaque
  groupe multi-axes (battement Droite/Gauche, critères Inter/Exter…) porte ses
  pastilles — toucher un axe le montre ou le cache, pour cet essai seulement
  (état de session `atelierCtx.axesOn`, `axesActifs()` pure). La configuration
  du scénario reste intacte ; la donnée ne change pas de forme (un côté caché
  est un champ absent, pas un zéro — la conformité filtrait déjà les vides) ;
- **portes de test** : 3 sur `axesActifs`, 1 hors-suite sur les dates.

### Corrigé
- **les 8 champs date sont bornés** (min 2025, max 2035) : le sélecteur
  démarre à une année utile au lieu de défiler depuis l'an 1. Au passage, le
  remplacement global avait corrompu un sélecteur CSS
  (`input[type="date" min=…]` — les attributs dans les crochets) : réparé, et
  la porte hors-suite lit le fichier réel pour l'empêcher de revenir.

### Vérification
- 499 → **502 tests** ;
- contre-regard **deux fautes, deux portes** (avec assert) : `axesActifs`
  aveugle → 2 tests tombent ; bornes retirées → la porte dates tombe
  (« 0 bornés ») ; restauration par copie, empreinte identique.

## [4.81.2] — 2026-10-13 · Tour 63

**Le bandeau « Corriger maintenant » ne crie plus sur un état propre.**
Benjamin, sur la prod fraîchement importée : « pourquoi l'outil me propose de
corriger alors ? c'est source de problème ! ». Cause : la branche « correcteur
manquant » (4.74.3) détectait tout outil à logements D1/D2 dont le champ
`correcteur` est vide — or c'est la forme **correcte** depuis le générateur v3 :
les positions vivent sur les logements, qui SONT les correcteurs (constitution
2 ter, Tour 58). Le bandeau annonçait donc un défaut sur TOUTE la base propre.

### Corrigé
- `detecterOutilsD1D2` : la branche completOnly est **retirée du déclencheur** —
  la détection ne voit plus que de vrais regroupements (outils distincts qui
  fusionneraient) ; `compterCorrecteursManquants` supprimé, le bandeau ne
  compte plus que regroupements + inversions ISO/MABEC ;
- le champ `correcteur` d'un outil reste rempli par la réparation elle-même
  (`renseignerCorrecteur`, 4.77) quand un vrai regroupement a lieu ;
- le test 4.74.3 qui verrouillait l'ancien comportement est **inversé** : la
  même forme d'état est désormais attendue SILENCIEUSE, migration sans effet.

### Vérification
- 501 → **499 tests** (4 tests 4.74.3 remplacés par 2 portes inverses) ;
- contre-regard : faute ré-injectée **avec assert** → les deux portes v3
  tombent (`recu= 1, attendu= 0`) → restaurée par copie, empreinte identique ;
- **le fichier v3 réel** (56 scénarios) passé par la logique du bandeau :
  0 regroupement, 0 inversion → **bandeau muet**.

## [4.81.1] — 2026-10-12 · Tour 62

**La porte de l'import réparée — elle était muette depuis 14 versions.**
Depuis la 4.53.0 (29/09), le bouton « 📂 Importer » ne faisait **rien du
tout** : `preparerImportDepuis()` lisait `source.livraisons` — `source`
est le paramètre d'une *autre* fonction (`migrerArbre`) — et la
`ReferenceError` mourait en silence dans le `onload` du FileReader. Aucun
panneau de choix, aucun message d'erreur, aucun import. L'import du fichier
d'état fusionné de Benjamin (12/10, veille de la session Matis) n'a jamais
atterri pour cette seule raison — daté par l'export post-import : structure
inchangée, la panne invisible.

### Corrigé
- `livraisons: migreImport ? (migreImport.livraisons || []) : []` — les
  livraisons normalisées existent déjà dans le résultat de `migrerArbre` ;
  le repli (anciens formats) n'en porte pas ;
- **porte de test** : « porte import : preparerImportDepuis prepare un
  format 8 (lignes, revision, livraisons) » — le test fait ce que le clic
  fait. Contre-regard : faute ré-injectée → **vue**
  (`["ReferenceError: source is not defined"]`) → restaurée par copie
  sauvegardée, empreinte identique.

### Vérification
- 500 → **501 tests** ;
- le fichier d'état fusionné réel (`ETAT_FUSION_PROPRE_2026-10-12.json`)
  passe par `preparerImportDepuis` dans le harnais : 10 lignes, révision
  421, baseline « Classeur Matis 6781.0 », T517 D1/D2 avec MABEC.

## [4.81.0] — 2026-10-12 · Tour 61

**La synchro cloud ne télécharge plus l'état complet à chaque cycle** — le
pull aveugle est remplacé par un tampon léger, sur ordre de Benjamin après la
restriction du projet Supabase. Déployé sur le domaine **projet** ; la prod
attend la phrase de déploiement.

### Le fait qui a déclenché le tour

Le 12/10, Supabase restreint le projet `suivi-septfons` :
**`exceed_egress_quota`** — le quota mensuel de bande sortante du plan gratuit
est épuisé, tous les endpoints répondent 402. Le mail parlait d'une pause-7-jours
pour inactivité ; le vrai problème était l'inverse : **trop d'activité** — mais
de la mauvaise. Cause identifiée : `cloudSync()` re-téléchargeait l'état
complet (~3,43 Mo) à **chaque** cycle — au chargement, au focus, et toutes les
90 secondes par `setInterval` (ligne 16154) — pour comparer une date.
~132 Mo/heure par onglet ouvert : quelques jours d'onglet à l'atelier et les
5 Go/mois du plan gratuit tombent.

### Changé

- **`cloudLireTampon()`** (nouveau) : lit `select=modifie_le,modifie_par`
  (~100 octets). C'est elle que **chaque** cycle de synchro emprunte
  désormais.
- **`cloudSync()`** : même flux, mêmes décisions, même ordre — cloud vide →
  rien ; premier contact → dialogue ; bougé + saisies locales → fusion
  automatique ; bougé + poste propre → adoption silencieuse ; pas bougé +
  saisies → dépôt ; rien → point d'horloge. La seule différence : la lecture
  lourde (`cloudLireEtat()`, le `donnees` complet) ne se paie **que lorsqu'une
  décision en a besoin** — premier contact, adoption, fusion. Le dépôt
  (`cloudEcrireEtat`) conserve sa lecture complète : il archive l'ancienne
  version, il lui faut le contenu. Gain mesuré : ~99,997 % de bande en moins
  sur le cycle de routine (3,43 Mo → ~100 octets par 90 s).
- **Test réparé au passage** : « nouveautés : l'entrée du jour reste visible »
  cherchait `4.25.0` codé en dur (époque v4.27) ; l'entrée de plus de 10 jours
  étant filtrée, le test aurait échoué sur la 4.80.0 aussi, ce jour-là. Il est
  ancré à `TOOL_VERSION` — l'invariant réel — et non plus à un numéro.

### Vérifications

500 tests \| 0 échec au harnais (497 + 3 portes cloud nouvelles) ; contre-regard
selon le protocole : règle cassée volontairement (le tampon re-télécharge le
`donnees`) → **exactement un test la voit** (la porte « JAMAIS le donnees ») →
restauration par copie, empreinte `c13417e9…` identique avant/après, 500 verts.

### Ce qui reste à la main

La restauration du service est côté dashboard (réinitialisation mensuelle du
quota — décision de Benjamin : attendre). Tant qu'elle n'a pas eu lieu, les
clients affichent « cloud injoignable » et travaillent en local, sans perte :
le dépôt initial de Matis attend la restauration.

## [4.80.0] — 2026-10-02 · Tour 56

**Retour à l'identité d'avant le Design System B**, sur demande de Benjamin :
« on garde le design système avant le design système B, avec notre nouvelle
infrastructure ». Déployé sur le domaine **projet** ; la prod n'a pas bougé.

### Ce qui a été décidé, et mesuré avant de le faire

La maquette d'accueil de `Hermes Version/maquette_ecran_accueil_v1.html`
n'attendait pas d'être implémentée : elle **l'est déjà** (ligne 15544, on
atterrit dessus au chargement ; les cinq chiffres de la maquette sont déjà
dans `accueilTuileHTML`, lus dans `gainLigne()`). Ce n'était donc pas une
maquette à refaire, mais une identité à restaurer.

Le Design System B (4.63.0, 30/09) n'avait **pas supprimé** la couche
d'aplats : `--head` (#2F4159), `--fill`, `--fill-good`, `--on-accent`,
`--radius-lg` sont tous restés intacts. Il avait changé la base — page
blanche, angles à 2 px, bleu moins profond — et surtout réduit la typographie
à **une seule famille** pour les titres et le texte. Les aplats n'ont pas
disparu : ils ne ressortaient plus.

### Changé

- **la palette** : `--ink #000000 → #1a1a1a`, `--body #5C5D62 → #4a5560`,
  `--label #6E6E73 → #5a6470`, `--blue #006AB3 → #1B5EA6`,
  `--red #E30045 → #E2001A`, `--fill #006AB3 → #1B5EA6`,
  `--bg blanc → #e8eaed` (cartes blanches sur fond gris : c'est ce retrait
  qui fait ressortir les aplats), rayons `2px → 3px` et `4px` ;
- **l'impression** : le bloc `@media print` portait ses propres valeurs
  dérivées du DS B (`--blue #005C99`, `--red #B8003A`). Rétabli sur l'identité
  SPK, le rouge seul s'assombrit pour le tirage papier (#b30016) ;
- **la hiérarchie de forme** : `--font-disp` et `--font-body` étaient **la
  même déclaration** (Roboto). Les titres reprennent **Manrope**, récupéré
  de l'historique git — exactement le fichier qui était embarqué avant le
  DS B, 25 Ko, aucun appel réseau. Trois rôles, trois formes : Manrope /
  Roboto / IBM Plex Mono ;
- **le mode nuit n'a pas été touché** : le DS B ne l'avait jamais modifié.

Aucun calcul, aucune fonction, aucune saisie : c'est un changement de valeurs
de tokens, pas de logique. Conséquence secondaire : le fichier mélangeait
deux palettes depuis le 30/09 (CSS d'impression A4, graphiques, texte
d'aide des Nouveautés qui annonçait « bleu #006AB3 ») — le retour en arrière
répare cette incohérence au lieu d'en créer une.

### Vérification

- **497 tests | 0 échecs**, plus 6 paires de contraste et **11 portes
  d'identité** lues sur le CSS réel. Le contrôle de contraste n'a demandé
  **aucune** modification : il lit les valeurs, il ne les fige pas — il a
  donc recalculé seul, et ses six ratios sont exactement ceux mesurés avant
  le choix (6,01 / 7,61 / 17,40 / 7,61 / 6,57 / 4,94). Quatre sont
  **meilleurs** qu'en DS B, les deux autres restent au-dessus de 4,5:1 ;
- **contre-regard, un angle mort trouvé et refermé.** Remettre
  `--font-disp` sur Roboto — c'est-à-dire annuler *exactement* la plainte
  de Benjamin — laissait la suite à **497/0**. La seule garde qui existait
  (le contraste) ne contrôle pas la FORME, seulement le plancher 4,5:1. Les
  11 portes d'identité referment l'angle : valeurs, rayons, **famille des
  titres distincte de celle du texte**, présence réelle du `@font-face`, et
  **disparition des valeurs du DS B** — une ré-application du DS B échoue
  désormais. Faute ré-injectée : 2 portes vues, sortie 1 ; restaurée par
  copie, empreinte SHA-256 identique ;
- **un mensonge d'affichage réparé au passage** : `runTests()` imprime son
  résumé *avant* que les contrôles hors-suite ne tournent, donc une
  régression de palette s'affichait « TOUT EST VERT — 497 tests | 0 échecs »
  alors que le processus sortait en 1. Le code de sortie disait vrai,
  l'écran mentait. Un verdict affiché ne vaut que s'il couvre tout ce qui a
  été contrôlé ;
- **piège Windows rencontré** : `core.autocrlf = true`, donc `git checkout`
  rend le fichier en CRLF alors que le fichier de travail était en LF. Le
  script de restauration ne compare que des chaînes multi-lignes : il n'a
  plus rien trouvé, et **allait le signaler** au lieu d'écrire un fichier vide.
  C'est son garde-fou « motif trouvé 0 fois → arrêt », mis en place au
  Tour 55, qui l'a signalé.

## [4.78.0] — 2026-10-01 · Tour 50

**La vue CPP** (Tour 49 : « à Z Code de construire, à Hermes de relire »).
La direction de Benjamin (constitution §1 v1.9) rendue lisible : opération par
opération, outil par outil, logement par logement.

### Ajouté
- **`vueCppData()`** — pure : l'arbre entier en une passe. À chaque OP :
  l'axe OUTILLAGE seul (`coutsDetail().plaquettes` — la même mesure que la
  colonne I du classeur), le meilleur essai chiffrable, les outils et
  logements avec MABEC/prix/arêtes/DDV ; l'axe TEMPS collecté À PART
  (jamais mêlé) ; les OP non chiffrables déclarées (§3.2) ; la référence
  Matis lue de `cibleCPP` (06d831f) ;
- **`libelleEcartCpp()`** — l'écart en toutes lettres : « X € SOUS/AU-DESSUS
  de la référence Matis », « aucune référence Matis — colonne I vide » (dit,
  pas zéro) ;
- **le rendu** : pièces dépliables (référence ouverte par défaut), OP avec
  part en % de la pièce et meilleur essai (« −X si passé en série »),
  logements avec MABEC ; le temps valorisé affiché séparément avec sa
  non-comparabilité écrite ;
- **la porte** : bouton « 🔍 Vue CPP » dans le pied de l'accueil (là où la
  hiérarchie regarde) ; panneau dédié ; lecture seule, compatible gel
  d'audit.

### Vérification
- 434 → **443 tests** ;
- contre-regard en deux actes (leçon 4.74.1 ré-appliquée) : la panne « le
  total avec machine comparé au classeur » (2 quater violée) fut d'abord
  **invisible** — le test n'avait ni machine ni rebut actifs, donc total =
  outillage ; cas vulnérable ajouté (machine 50 €/h + rebut + cycle) →
  panne re-injectée **VUE** (0,8833 vs 0,0500), restaurée par copie
  sauvegardée, 443/0 ;
- vérifié au navigateur sur les données réelles (capture) : obtenu vs
  référence par pièce, écarts en toutes lettres, temps séparé.

## [4.79.0] — 2026-10-01 · Tour 52

**Les promesses de l'interface sont vérifiées, et l'A4 Mission existe enfin.**
Deux chantiers confiés par Hermes (Tours 50-51) : le contrôle « une question
sur le code se pose au code » et l'écriture de `missionA4HTML()` — le clic
mort né en 4.52. Un troisième est né de la construction : le CSS d'impression
A4 vivait depuis la 4.53 dans le template du rapport autonome, pas dans le
document principal — l'impression d'une livraison n'a jamais marché.

### Ajouté
- **`PROMESSES_UI` + son test** — la liste écrite à la main des portes de
  l'interface (30 portes, 45 fonctions), une par une vérifiée par `typeof`
  résolu **dans la portée du script** — la réponse du moteur, pas une analyse
  du source. Le scanner d'`onclick` imaginé d'abord n'avait rien à mordre :
  ce fichier compte 0 attribut `onclick=` et 166 `addEventListener`. Une
  promesse non tenue = un clic mort, vu par les tests (règle Hermes T50 :
  « une boucle sur les gestionnaires, un typeof par fonction, un ok() par
  résultat ») ;
- **`missionA4HTML()`** — l'A4 hiérarchie vivant : gains ACTÉS / EN COURS en
  deux blocs distincts (§3.4), timeline des essais récents avec statut
  (conforme / non conforme / arrêté / en cours), plan poste par poste,
  prochaines étapes, protocole 5× écrit. Source unique : `cartePostes()` /
  `gainPoste()` comme la carte et `creerLivraison()` — jamais un recalcul
  local. La page dit sa différence avec la livraison : elle **se recalcule à
  chaque édition**, là où la livraison fige ;
- **`essaisRecents(n)`** — le collecteur de la timeline, tri par date
  décroissante, les essais sans date passent après ;
- **le CSS d'impression A4 dans le document principal** — mêmes classes
  `.m4` que le template historique, sélecteurs doublés
  `body.print-livraison #livraisonImpression` /
  `body.print-mission #missionA4`. Le doublon dans le rapport autonome y est
  mort (aucun `#livraisonImpression` n'existe là-bas) ; son retrait est un
  chantier de nettoyage séparé.

### Corrigé
- **l'impression A4 des livraisons (née morte en 4.53.0)** — le bouton 🖨 d'une
  livraison posait `body.print-livraison` et remplissait
  `#livraisonImpression`, mais les règles vivaient dans la chaîne du rapport
  de validation téléchargé : le navigateur imprimait l'écran, pas l'A4.
  Daté au git : introduit dans `a0e4d6e` (29/09), jamais stylé dans le
  document principal. Le bloc v4.79 ci-dessus le répare pour les deux A4.

### Vérification
- 443 → **497 tests** (8 A4 Mission + 45 promesses + 1 essaisRecents), 0 échec ;
- contre-regard, deux pannes injectées : (A) `missionA4HTML` renommée → la
  suite va **jusqu'au bout** (497 exécutés, règle v1.7), **9 échecs** dont la
  promesse avec la preuve exacte `recu="undefined"` ; (B) bloc CSS d'impression
  retiré du head → **3 échecs** du garde-fou CSS. Restaurées chacune **par
  copie sauvegardée, octet pour octet** (§6.8), état final 497/0, exit 0 ;
- enseignement du contre-regard : le harnais n'expose plus `missionA4HTML` par
  identifiant dans son API (une fonction manquante y explosait au chargement
  et masquait le verdict) ; et le test de contenu dégrade sur du vide au lieu
  de couper la suite ;
- navigateur : `typeof missionA4HTML === "function"` dans le vrai moteur ;
  CSSOM du document principal : 19 sélecteurs `print-mission`, 19
  `print-livraison` ; en mode `body.print-mission`, le seul élément visible
  est l'A4 ; timeline rendue avec statuts, plan vide **déclaré** (« aucun
  poste chiffré »), capture faite ;
- garde-fou harnais : les règles `print-livraison` / `print-mission` /
  `#missionA4` doivent vivre dans le head du document principal (avant le
  premier `<script>`) — la classe du bug né en 4.53 est fermée pour toujours.

## [4.75.0] — 2026-10-01 · Tour 41 · Option A

**Depuis l'accueil, la carte s'ouvre SUR la ligne cliquée.** Le diagnostic du
bug de Benjamin : la carte était déjà structurée par ligne (sections
`ca-ligne` de la 4.51), mais le clic depuis un tableau de bord ouvrait la
carte **au début** — devant HESSAPP, quoi qu'on ait cliqué. Avec des postes
homonymes (« Ébauche » sur quatre lignes), il se retrouvait « sur EMAG 1 » en
croyant regarder EMAG 3.

### Modifié
- **`ouvrirCarte(ligneId)`** — paramètre optionnel : la carte défile jusqu'à
  la section de la ligne cliquée (`scrollTop` sur le conteneur du panneau) et
  la surligne deux secondes (outline bleu + titre bleu) ; sans argument,
  comportement inchangé ;
- la section porte `data-ligne-id` ; les tuiles de l'accueil passent leur
  ligne au clic (clavier inclus) ;
- le bandeau de migration affiche **trois lignes distinctes** (regroupements /
  correcteurs manquants / références attendues) — `compterCorrecteursManquants()`
  sépare les outils déjà regroupés des regroupements à faire.

### Vérification
- 434/434, tout vert ; contre-regard : panne « logements effacés pendant le
  remplissage du correcteur » → **vue** (434/1), restaurée par copie
  sauvegardée ; navigation EMAG 3 vérifiée au navigateur (section ciblée,
  visible à l'écran).

**Décision Benjamin (discutée, pas codée)** : pas de retour arrière du
design DS B — le bug de navigation ne venait pas de la palette mais de
l'ouverture de carte sans ciblage.

## [4.74.3] — 2026-10-01 · Tour 40 (complété)

**Le correcteur sur les outils DÉJÀ migrés, et les trois lignes du bandeau.**
Benjamin avait lancé « Corriger maintenant » avant la 4.74.2 : ses outils
fusionnés sont sauvegardés **sans correcteur**, et le bandeau s'était éteint —
plus aucune chance de le remplir.

### Ajouté
- `detecterOutilsD1D2` détecte aussi ce cas : logements nommés par position
  (D1, D2…) + correcteur vide → `completOnly` (remplissage sans regroupement) ;
- `compterCorrecteursManquants()` — compté À PART : le bandeau ne dit plus
  « en outils séparés » pour un outil qui ne l'est plus ;
- le bandeau affiche **trois lignes distinctes** : regroupements à faire /
  correcteurs manquants / MABEC attendent leur référence.

### Vérification
- 430 → **434 tests**, tout vert ; contre-regard : panne « les logements
  effacés pendant le remplissage » → **vue** (434/1), restaurée par copie
  sauvegardée.

## [4.74.2] — 2026-10-01 · Tour 39

**La référence plaquette et le correcteur, remplis depuis le classeur**
(Benjamin n°4 : « la référence plaquette est le champ ISO du fichier de
Matis, et le correcteur c'est la ref après l'outil »). Vérifié sur la vraie
feuille : l'en-tête du classeur le dit — colonne A = « N° d'outil / N°
correcteur », colonne C = « ISO », D = « MABEC ».

### Corrigé
- **le lecteur** : l'ISO (colonne C) remplit `logement.ref` — il était lu puis
  jeté dans « article » depuis la 4.55 ; le correcteur (suffixe D1/D2 de la
  colonne A) remplit `outil.correcteur` ;
- **`reparerOutilsD1D2`** : l'outil fusionné porte le correcteur — les
  positions du groupe, « D1, D2 » ;
- **la migration d'inversion, cas 2** : une référence vidée par la 4.74.1 dont
  le MABEC est connu ailleurs (scénarios « base excel » : ref = ISO,
  codeArticle = MABEC) est **complétée depuis le classeur** — le rapport dit
  « complétée depuis le classeur (ISO) » au lieu de « à saisir » quand c'est
  possible ; `isoConnuPourMabec()` cherche partout.

### Vérification
- 425 → **430 tests**, tout vert + contraste ;
- contre-regard : panne « l'ISO lu puis jeté » (retour à l'ancien
  comportement) → **vue par un test**, restaurée par copie sauvegardée ;
- vérifié au navigateur sur les vraies lignes T543 : correcteur « D2, D1 »,
  D2 = SNGN090416T00520 SN60, D1 = TNGN160412T02020 SL506 — exactement les
  valeurs données par Benjamin.

## [4.74.1] — 2026-10-01 · Tour 38

**L'inversion ISO / MABEC, détectée et permutée à la demande** (Benjamin,
retour d'usage n°3 : « les codes MABEC du T543 sont dans le champ référence
plaquette »). Le mapping correct est documenté depuis l'import 4.72 :
colonne ISO → `logement.ref`, colonne MABEC → `logement.codeArticle`. Six
logements des scénarios d'atelier portaient le MABEC dans `ref`, sans
codeArticle.

### Ajouté
- `estCodeMabec` (format lettre + 3×3 chiffres — ne ressemble à aucun ISO),
  `detecterInversionMabec`, `migrerInversionMabec` (rapport en toutes
  lettres), `compterInversionsMabec` ;
- le **bandeau de démarrage** annonce les deux migrations (regroupements
  D1/D2 ET inversions MABEC) et « Corriger maintenant » applique les deux
  avec le rapport consolidé ;
- l'ISO n'étant pas dans les données, `ref` **se vide** — il ne s'invente
  pas ; la référence plaquette restera à saisir (dit dans le rapport).

### Vérification
- 421 → **425 tests**, tout vert + contraste ;
- contre-regard en deux actes : panne « permuter tout logement sans
  codeArticle » d'abord **invisible** (le sain du test avait un codeArticle —
  non représentatif), puis **vue par 2 tests** une fois le sain rendu
  vulnérable (ISO sans codeArticle) : la permutation ne frappe que le format
  MABEC, jamais un ISO. Restaurations par copie sauvegardée ;
- la leçon du tour : **un test de protection n'existe que si son cas est
  représentatif** — un sain trop bien habillé ne protège rien.

## [4.74.0] — 2026-10-01 · Tour 37

**La migration des outils D1/D2 séparés, dans les DONNÉES** (Benjamin : la
composition de son scénario montrait encore « T543 D1 » et « T543 D2 » en deux
outils). Le lecteur avait reçu la règle (4.73) ; les données créées avant
n'avaient jamais été migrées.

### Ajouté
- **détection au chargement** : si des outils séparés (même porte-outil,
  positions D1/D2) existent dans le suivi, un bandeau ambre le dit avec le
  compte et les noms — **32 porte-outils** sur les données réelles ;
- **correction À LA DEMANDE** (§7.4 : la donnée se touche avec consentement) :
  « Corriger maintenant » applique `reparerOutilsD1D2()` sur tous les
  scénarios de toutes les lignes, affiche le rapport (ligne · référence · OP :
  n outils regroupés en 1, logements nommés), **sauvegarde**, et réaffiche ;
- **les distinctions réelles sont gardées** : un outil NU (« T543 » sans
  position) n'est jamais fusionné à l'aveugle — il est signalé à l'atelier ;
- les marqueurs de rapport (`_fusionReparee`, `nbOutils`) ne restent pas dans
  les données (testé).

### Vérification
- 414 → **421 tests**, tout vert + contraste ;
- contre-regard : panne « fusion à l'aveugle de l'outil nu » (distinction
  réelle détruite) → **vue par un test**, restaurée par copie sauvegardée ;
- constats du tour consignés dans les tests : `normalizeLigne` copie en
  profondeur (la migration se vérifie DANS la ligne) ; `reparerOutilsD1D2`
  rendait deux fois l'outil fusionné sans id — corrigé au Tour 34, la
  migration en profite.

## [4.73.2] — 2026-10-01 · Tour 36

**Le bouton « Fermer » du détail Classeur Matis ne fermait rien** (bug
Benjamin n°2, retour d'usage — deux en deux clics). Le panneau de détail est
rendu avec `innerHTML` au clic sur « Détail par outil » : son bouton Fermer
était posé mais **jamais branché** — aucun handler ne lui avait jamais été
donné.

### Corrigé
- le Fermer se branche là où le panneau est construit (`renderMatis`, au clic
  sur « Détail par outil ») — vérifié au navigateur : le panneau s'ouvre,
  **le clic ferme**.

### Leçon consignée (Tour 36)
Deux bugs d'usage en deux clics, tous deux dans les panes rendus par
`innerHTML` — là où les harnais ne regardent pas. **Un bouton sans handler
est un écran bloqué** ; le balayage des boutons connus des autres panneaux
(accueil, carte) n'a rien trouvé d'autre.

414/414, contraste vert.

## [4.73.1] — 2026-10-01 · Tour 35

**Le cul-de-sac de l'écran Classeur Matis** (bug trouvé par Benjamin EN
UTILISANT l'outil — le premier vrai retour d'usage, et il a servi) : sans
lecture en cours, l'écran disait « Choisissez le fichier » **sans proposer
aucun bouton pour le choisir** — le champ n'apparaissait qu'APRÈS une première
lecture. Un écran cul-de-sac, exactement ce que la constitution §5.2 interdit.
Présent depuis la 4.55.0, invisible jusqu'ici parce que tous nos tests
simulaient une lecture déjà faite.

### Corrigé
- l'état d'attente porte désormais le bouton **« 📂 Lire le classeur de
  Matis… »** (même barre que l'état « lu », même handler).

### Vérification
- 414/414, contraste vert ; au navigateur : bouton présent et branché sur
  l'écran non lu.

## [4.73.0] — 2026-10-01 · Tour 34 (passation Tour 33)

**Le lecteur du classeur connaît la règle porte-outil.** Benjamin voyait encore
« deux outils distincts T513 D1 et D2 » — la cause était dans `matisLireClasseur`,
qui empilait les lignes plates sans la connaissance métier que le reste de
l'outil avait acquise (diagnostic exact d'Hermes au Tour 33).

### Corrigé
- **une ligne Excel = UN logement** : chaque ligne construit désormais un outil
  à un logement (MABEC, article, prix, arêtes, DDV de SA ligne) et la sortie
  passe par **`reparerOutilsD1D2()`** — « T513 D1 » + « T513 D2 » se lisent
  **« T513 — 2 logements »**, positions comme noms de logements, ordre
  d'origine préservé ;
- **l'écran dit le regroupement** : « 2 porte-outils regroupés à la lecture… »
  en encadré bleu info (les phrases de `reparerOutilsRapport`), et le nombre de
  logements se lit sur la ligne du détail (« T513 — 2 logements », « 2 MABEC ») ;
- **rien n'est fabriqué** : pas de MABEC, prix ou production absents du
  classeur ; une production à 0 reste « jamais travaillée ».

### Corrigé aussi — le bug découvert en branchant
`reparerOutilsD1D2` rendait l'outil fusionné **DEUX FOIS** pour des outils
**sans id** (les lignes du lecteur — les outils saisis ont un id) :
`fusionnes.get(undefined)` ne remplaçait rien. **Clé d'identité avec fallback**
(`__pos_` + numéro), déclarée AVANT tout usage (TDZ constaté au harnais).
L'import (avec ids) et le lecteur (sans ids) fusionnent tous les deux.

### Vérification
- 408 → **414 tests**, tout vert (5 tests du lecteur : fusion, noms D1/D2,
  rien de fabriqué, écran) ;
- contre-regard en deux actes (leçon 4.71.0 appliquée) : panne « le lecteur ne
  groupe plus » → **325 tests** : la suite ne va plus jusqu'au bout, le total
  qui chute EST le signal ; panne « placeholder muet » (4.65.1) → 414/1, vue.
  Restaurations par copie sauvegardée, marqueurs vérifiés.

## [4.69.0] — 2026-09-30 · L3 — *les aplats de couleur*

**« Le changement est LOIN d'être radical. » — il avait raison, et voici pourquoi.**

L1 avait traité la **surface** (fond, graisse). Le vrai écart était la **densité de
couleur** : l'outil affichait **122 aplats** — bleus, verts, ambres, rouges — sur les badges,
les fonds de tuiles, les lignes, les étiquettes. La charte CeramTec est **90 % noir, blanc
et gris** : *« les couleurs d'accent ne sont JAMAIS des aplats massifs »*. Le rouge n'existe
que sur l'onglet actif, une puce d'alerte et le cercle du CTA ; le bleu, en filet de 2 px.

### 4.68.0 — les 69 teintesDISCÈTES

Les fonds de badges, de puces et de lignes alternées passent de `--blue-bg` / `--amber-bg` /
`--green-bg` / `--red-bg` à **`--gray-50`**. On garde la **structure** (on voit toujours
qu'il y a un bloc) sans la couleur.

### 4.69.0 — les 13 aplats PLEINS

`button.primary`, `button.save`, `.baseline-pill.active`, `.tag-pill.on`,
`.annot-tool.active`, `.badge.ok/.risk/.warn`, `.status-badge.risk`, `#dialogOk.danger`,
`.aide[open] summary`, `body.locked #lockBtn`, `.params-sync:hover`.

**Aplat plein → fond blanc + texte coloré + filet 1 px.** La couleur cesse d'être une
surface pour devenir un **signal** : c'est exactement ce que la charte demande.

### Ce qui reste, et c'est voulu
**35 aplats** subsistent : points de 6-8 px, barres de progression, pastilles d'état,
`.pc-num`. Ce sont les éléments que la charte **autorise explicitement**. On ne les supprime
pas — on les garde.

### La règle qui protège l'information (§5.2)
Retirer un fond ne doit **jamais** retirer l'information. Vérifié : les dix libellés d'état
(« à chiffrer » 30, « en cours » 80, « gagné » 26, « en production » 60, « opportunité » 19,
« non chiffrée » 10, « à saisir » 24, « hors périmètre » 25) sont **intacts**. L'écran est
moins coloré, **pas moins informatif**.

Contraste vérifié sur blanc : bleu foncé 7,02:1 · rouge foncé 6,78:1 · vert 5,39:1 ·
ambre 5,02:1. **Tous AA.**

### Tests
406 → **406** (aucun calcul touché).

## [4.70.0 / 4.70.1] — 2026-09-30 · L4 + L5 — *les formes*

**Décision de Benjamin :** les boutons cercle + chevron, le filet bicolore et le hero, puis on
s'arrête. **Et surtout : on garde la densité** — « un régleur doit tout voir sans faire
défiler, sinon il perd du temps en atelier ». Pas de `max-width: 1380px`, pas d'air ajouté.

### 4.70.0 — le bouton « cercle + chevron »

La charte, §4.3 : *« le bouton n'est JAMAIS un gros pavé rectangulaire opaque. Il est composé
d'un disque circulaire abritant un chevron ›, flanqué d'un libellé textuel sobre. »*

Appliqué **en CSS pur** : le disque est un `::before`. **Aucune balise n'est touchée** —
les 152 `<button>` et leurs 320 `id` sont intacts, donc aucun handler n'est cassé et
l'opération est réversible en une ligne.

**Deux exclusions, qui sont des choix :**
- les **24 boutons icône-seule** (✕, +, −, SVG) n'ont pas de libellé : on ne leur en
  invente pas, et un chevron à côté d'une croix serait un doublon ;
- les boutons de la **barre** sont de la navigation : la charte leur veut du texte avec
  l'onglet actif souligné, pas un cercle.

### 4.70.0 — la barre

Filet **bicolore de 2 px** sous la barre (rouge sous l'onglet actif, bleu sur le reste), et
l'onglet actif porte un **souligné rouge** — jamais un fond. C'est ce qui dit « tu es ici »
sans ajouter de couleur.

### 4.70.1 — le hero, dans l'ordre imposé

Filet bleu **60 px** → intro en **300** → titre **36 px en 700**, et le **mot-clé en rouge**.

**Z Code avait déjà fait un en-tête (4.65.0) — mais en 21 px, en MONO, en 800, fil d'Ariane
en 9 px majuscules.** C'était du mono d'atelier, pas la typo de campagne. **Le contenu ne
change pas** : le périmètre et l'index restent des données réelles. Seul le gabarit change.

Responsive : 27 px sous 720 px, filet ramené à 44 px.

Contraste vérifié sur le hero : titre noir 21:1 · mot-clé rouge 4,83:1 · intro 6,57:1 · sous-titre 6,29:1 (déjà en `--body`, pas en `--label` — Z Code avait bien fait).

### Tests
406 → **406** (aucun calcul touché, aucune balise touchée).

## [4.70.2] — 2026-09-30 · L6 + L7 — *la charte est complète*

**Benjamin : « continue jusqu'à la fin ».** Les deux derniers chantiers.

### L6 — le champ souligné

La charte, §4.4 : *« aucun cadre, aucun fond coloré, aucun arrondi. Une bordure
inférieure sobre de 1px qui devient rouge au focus. »*

On agit sur `.cell` — le conteneur de saisie — **pas sur le `<input>` nu**. L'outil compte
**26 cases à cocher, 7 sélecteurs de fichier et 3 sélecteurs de couleur**, et **un filet
sous une case à cocher n'indique rien** tout en la rendant illisible. Ces trois familles
sont donc **exclues, volontairement** : elles gardent leur cadre, et leur focus passe en
rouge.

Le `<select>` garde un petit triangle dessiné en CSS : un filet seul ne dit pas « il y a une
liste ici ». On lui rend la forme, pas la couleur.

Le focus clavier a son propre filet rouge (`:focus-visible`) : sans lui, un régleur qui
navigue au clavier ne voit jamais où il est (constitution §5.3).

### L7 — les tables industrielles

En-têtes en **capitales 11 px, poids 500, tracking .08em**, filets `--gray-200` sous
l'en-tête et `--gray-100` entre les lignes, survol `--gray-50`. C'est ce qui rend un
tableau lisible en atelier : **la séparation est un filet, jamais un encadrement.**

Le poste neutre garde `±0,000 €` et reste lisible (constitution §3.5 — la déclaration
exhaustive).

### Vérifié
**Le HTML est strictement identique** — 92 634 caractères avant et après, hors CSS et JS.
Aucune balise, aucun `id`, aucun handler touché. 152 boutons, 320 ids : intacts.

**406/406** tests.

### Et un contre-regard qui a taught quelque chose
Cinq pannes CSS injectées : **une seule vue par le harnais** (celle qui touchait un
contraste) ; les quatre autres sont passées sans bruit. Le harnais teste des **fonctions**
et le **contraste** — il ne voit pas une bordure qui disparaît.

**Les tests protègent ce qu'on a programmé, pas ce qu'on a dessiné.** C'est écrit dans la
constitution (v1.6, règle 9) : **un chantier de charte se vérifie à l'œil et à la capture,
jamais par « les tests sont verts ».**

## [4.71.0] — 30/09/2026 · le logement, enfin juste

**Benjamin : « EMAG1 OP40, l'outil T543 a 2 correcteurs D1 et D2, cela signifie qu'il
a 2 logements, chaque logement correspond à un correcteur »** — et, plus tard :
**« encore pas réglé le problème des logements »**.

C'était exact, et **mesuré** : le cas de Benjamin produisait **trois** logements.

---

**Le défaut, reproduit avant d'être corrigé**

L'atelier crée d'abord l'outil nu `T543` (qui arrive avec un `Logement 1` provisoire),
puis saisit `T543 D1`, puis `T543 D2` :

```
T543 [Logement 1]  +  « T543 D1 »  +  « T543 D2 »   =>   T543 [Logement 1 , D1 , D2]
```

**Trois logements pour deux correcteurs.** Le provisoire ne était jamais réclamé.

Saisir `T543 D1` puis `T543 D2` directement, sans l'outil nu, fonctionnait déjà. C'est
donc **l'outil nu créé en premier** qui déclenchait le problème.

---

**Trois corrections, mesurées une par une.**

**1. Le provisoire est réclamé par la première position.** Si l'outil nu ne contient
qu'**un** logement, encore au nom de défaut et **encore vide**, c'est lui qui devient `D1`.
On ne crée rien, on ne supprime rien — on donne à un provisoire le nom qu'il attendait.

Deux conditions rendent la règle sûre, et elles ne sont pas décoratives :
- le logement doit être au **nom de défaut** — « Bol », « Piste » disent plus que la
  position, on ne les touche pas ;
- il doit être **vide**. « Vide » se teste sur une liste explicite de ce que l'atelier a
  réellement tapé (MABEC, prix, code article, référence, mesures, conditions de coupe) —
  **pas sur tous les champs**, parce que `normalizeLogement` remplit `aretes:8` et
  `suiviTolerance:true` par défaut. Compter ça comme de la saisie rendrait la règle
  inapplicable. Si le provisoire porte déjà une information, la position s'ajoute **à
  côté** et l'atelier tranche.

**2. La clé de rapprochement ignore les espaces.** `T 543 D1` et `T543 D1` sont le même
porte-outil — l'atelier tape les deux, et son classeur contient les deux. En l'état, la
comparaison se faisait sur la chaîne brute : **deux outils distincts pour la même pièce.**
`matisClePorteOutil()` normalise espaces, tirets et points. **L'affichage ne change pas** :
`T 513 D1` reste `T 513 D1`. Seule la clé de rapprochement est normalisée.

**3. La réparation de ce qui est DÉJÀ saisi en double.** Les garde-fous protègent la saisie
à venir ; ils ne réparent rien — et Benjamin a déjà ses doublons dans les scénarios.

`reparerOutilsD1D2()` est une **fonction pure** : elle rend un nouveau tableau, ne modifie
aucune donnée, et **n'est jamais appelée d'elle-même**. L'atelier la déclenche, il lit ce
qu'elle va faire, il accepte ou refuse.

- elle ne fusionne que des outils dont la clé est **réellement** identique ;
- **MABEC, prix, arêtes, charnière, mesures et conditions voyagent intacts** ;
- un logement au **nom d'atelier** garde son nom ; seul un provisoire prend la position ;
- un outil **nu** de la même clé n'est pas fusionné — il est **signalé**, parce qu'il peut
  être le parent ou un outil distinct, et que c'est à l'atelier de trancher ;
- **l'ordre de la liste est conservé** : la fusion apparaît à la place du premier membre.
  Une réparation qui réordonne ferait chercher un outil au mauvais endroit.

`reparerOutilsRapport()` rend la même chose **en mots** : *« 2 outils "T 543" Meetings en 1,
avec 2 logements : D1, D2 »*. L'écran dit ce qu'il va advenir — on ne demande pas une
confiance aveugle.

---

**Un test de 4.66.0 encodait le bug**

Il affirmait qu'un outil nu `["Logement 1"]` actionné par `D1` devait garder **deux**
logements. C'était le logement fantôme qu'il validait. Corrigé, avec le motif écrit à côté,
et deux tests ajoutés : le provisoire qui porte un MABEC n'est **jamais** écrasé, et la
position vient s'ajouter à côté.

**408/408**, plus 27 tests de géométrie dédiés (`geometrie_test.py`).

---

**Et le contre-regard a eu un trou, dans la mesure elle-même.**

Cinq pannes injectées. La cinquième — *fusionner deux porte-outils différents* — n'était
**pas vue**. En réalité elle **plantait** le script de test, et mon contre-regard comptait
« 0 échec » : **un plantage ressemble à zéro échec**. Il ne comptait ni les plantages, ni la
moitié des tests exécutés.

Corrigé : le contre-regard vérifie désormais que le script **va jusqu'au bout**. Avec cette
mesure-là, **5 pannes sur 5 sont vues** — y compris la collision de clé, qui en donne 3.

**Un test qui rapporte « 0 échec » n'a pas forcément réussi : il a peut-être planté avant.**

## [4.72.0] — 30/09/2026 · les données du classeur de Matis, créées une bonne fois

**Benjamin : « je veux juste que les données du classeur de Matis soient créées une bonne fois
pour toutes correctement dans l'app, tu peux repasser et corriger toi-même toutes les erreurs
similaires ».**

Ce n'est pas une correction : **rien n'avait encore été importé.** `specsUsine` n'est qu'un
réglage, pas les données. Il fallait donc **créer**, à la source, et non réparer après coup.

---

**La voie : le mécanisme d'import de l'app, pas un raccourci.**

`generer_import_matis.py` lit le classeur (lecture seule, il ne le quitte jamais) et produit
`IMPORT_MATIS.json` (106 Ko), dans **la forme exacte** que `migrerArbre()` attend déjà.
Benjamin l'ouvre avec **Importer un suivi** — le geste qu'il fait déjà. Rien de neuf, rien
qui contourne l'architecture, tout est réversible.

**Résultat : 4 lignes, 12 références, 44 OP's, 129 outils, 192 logements.**

---

**Les erreurs de la famille, et ce que chacune devient**

| l'erreur | ce qu'elle devient |
|---|---|
| `T513 D1` et `T513 D2` vus comme deux outils | **un** porte-outil, deux logements — 14 porte-outils portent 2 ou 3 logements |
| `T 513` et `T513` | une seule clé de rapprochement, **l'affichage garde la forme de l'atelier** |
| ISO et MABEC écrits seulement sur la première ligne du groupe (fusion de cellules) | l'ISO est **reprise vers le bas** ; le MABEC **jamais** — une ligne sans MABEC n'héritera pas de celui du groupe précédent |
| production à 0 sur 8 feuilles sur 12 | **jamais travaillée**, pas « 0 » — on ne fabrique pas une mesure |
| `CPP réel` en `#DIV/0!` | la case reste **vide** ; aucun zéro inventé |
| une ligne Excel répétée (`T515 D1` deux fois) | **un** logement — deux exemplaires, pas deux outils — et le nombre est conservé dans la description |
| le MABEC n'existait **nulle part** dans le modèle | champ `mabec` ajouté au logement (v4.72.0) |

---

**Un trou de modèle, trouvé en route**

Le lecteur de classeur remontait déjà le MABEC — **mais `normalizeLogement()` n'avait aucun
champ pour le poser.** L'information était lue, puis perdue. Or le MABEC est *la* clé de
raccordement (« un MABEC = un article = un logement »). Il est ajouté, là où il doit être.

---

**Et un vrai bug de mon générateur, attrapé par son propre contrôle**

35 **identifiants d'outils en double**. Mon identifiant ne contenait pas la référence : deux
références d'une même ligne partagent les noms d'OP, et se chevauchaient. Un identifiant
doit être unique dans **toute** l'application, pas seulement dans un scénario. Corrigé, et
le contrôle le vérifie désormais.

**Deux autres erreurs étaient dans mes tests, pas dans les données** : je comparais les
productions en tri textuel, et je comptais les doublons au mauvais niveau. Le contrôle sert
aussi à ça.

---

**Vérifié de bout en bout, sur les vraies fonctions de l'application**

`verifier_import.py` fait passer le fichier produit dans les **vraies** fonctions
`migrerArbre` / `normalizeLigne` / `normalizeOp` / `normalizeLogement` de l'outil, et vérifie
après normalisation : 4 lignes, 12 références, 129 outils, 192 logements, **aucun
porte-outil en double**, `T543` avec **deux logements D1 et D2 portant deux MABEC distincts**,
le MABEC a survécu à la normalisation, les productions sont 2 490 / 4 180 / 6 781 / 8 149,
aucune mise à zéro. **TOUT EST VERT.**

**408/408** sur le harnais général, plus 27 tests de géométrie.

---

**Sept logements n'ont pas de MABEC — le classeur lui-même ne leur en donne pas.** Ils sont
signalés, pas remplis. Et les outils sans correcteur `Dx` (T532, T533, T535 en OP30) gardent
un logement provisoire, nommé comme tel.

## [4.76.0] — 01/10/2026 · le contexte périmé ne peut plus écraser une opération

**Suite du topo de Z Code (§1.3) : « le scénario KY3500 d'EMAG 1 s'affiche sous EMAG 3 ».**

Benjamin m'a passé le topo pour finir le job. J'ai audité. **`activeId` est sain** — `render()`
le garde-fou, et `switchOp()` / `allerVers()` ferment le contexte avant de le poser. **Le trou
est ailleurs, et il est plus grave qu'un mauvais affichage.**

---

**Le trou**

`data` est un tableau **séparé** de l'OP active. Et `syncActiveOp()` y écrivait
`op.scenarios = data` **sans vérifier d'où venait `data`**.

Or `syncActiveOp()` est appelé par :

- `saveData()`
- `backupSnapshot()`
- `exportData()`
- `cloudEcrireEtat()`

**Tous les chemins de persistance.** Une divergence ne produisait donc pas qu'un scénario
affiché au mauvais endroit : elle **réécrivait les scénarios d'une opération avec ceux d'une
autre**, et la sauvegarde l'emportait. **Perte de donnée silencieuse.**

---

**La correction — détecter, pas interdire**

On ne peut pas refuser l'écriture : pendant une restauration, ou un test, `data` est
légitimement un tampon. La règle est donc **précise** :

> un scénario de `data` qui se trouve ailleurs dans l'arbre appartient à une **autre
> opération**. C'est une fuite, pas un tampon.

Quand elle est détectée, **la hiérarchie fait foi** : on relit la vraie liste de l'OP active
au lieu d'écrire le tampon par-dessus — et on **signale** le dérangement à l'écran, parce
qu'un silence ici a déjà coûté une scène.

**Rien n'est effacé** : le scénario d'origine reste intact à sa place. C'est vérifié.

---

**Vérifié**

`test_contexte_perime.py` construit le cas exact de Benjamin — contexte EMAG 3, `data`
portant le scénario d'EMAG 1 OP40 — et vérifie trois choses : le scénario étranger **ne
remplace pas** l'opération, la vraie liste est revenue, **le scénario d'EMAG 1 est intact là
où il est**, et le dérangement est signalé.

Et surtout, **le cas d'une restauration** : un tampon sans scénario étranger est accepté et
écrit. La correction ne casse rien de ce qui marche.

**9/9.** Contre-regard : **4 pannes sur 4 vues** (détection supprimée, détection aveugle,
hiérarchie ignorée, boucle tronquée). **434/434** sur le harnais général.

---

**Ce que ça ne tranche pas**

La cause du déclenchement reste ouverte : *pourquoi* `data` a divergé chez Benjamin n'est pas
établi. Cette correction garantit qu'au pire, **rien n'est perdu et c'est visible**. Le reste
— un onglet resté ouvert, une restauration, un partage cloud — demande le chemin exact de
Benjamin, clic par clic.

## [4.77.0] — 01/10/2026 · T2D1, T5D1, et le T1 aux sept logements

**Benjamin, sur ses données réelles :**
> « un outil T1 avec 7 logements… un outil appelé T2D1 alors que l'outil est T2 et le
> correcteur D1, non renseigné dans le bon champ, idem pour le T5 appelé T5D1 »

Trois faits, trois corrections. Toutes dans la **fonction pure** `reparerOutilsD1D2()`, donc
valables pour la migration comme pour le lecteur de classeur — et toutes réversibles.

---

### 1. Le champ `correcteur` n'était pas rempli

`T2D1`, `T5D1`, `T543 D1` : le porte-outil et le correcteur sont dans le numéro. Le champ
`correcteur` — celui que Matis remplit et qu'on veut voir — **restait vide**.

`renseignerCorrecteur()` le remplit, et **ne touche pas au numéro** : le contrat de l'outil veut que le numéro reste ce que l'atelier a écrit, et les tests le verrouillent. Si l'outil
n'a aucun logement, il en reçoit un qui porte le correcteur — sans point de départ, l'écran ne
peut rien montrer.

### 2. Sept logements de même nom sur un seul outil

`dedoublonnerLogements()` réduit les logements de **même nom** à un seul, en gardant **le plus
renseigné** — jamais le premier arrivé, qui peut être le plus vide. MABEC, prix, arêtes et
charnière sont conservés ; le logement gardé est **complété** de ce que les autres
apportaient, on ne remplace jamais une donnée par une case vide.

**On ne renomme pas.** Les 7 « Plaquette » ne portent aucune position : les réduire à un
emplacement provisoire et ajouter le logement du correcteur, c'est tout. Les inventer serait
exactement ce qu'on refuse partout ailleurs.

### 3. Le provisoire est *réclamé*, pas doublé

Un outil « T2D1 » avec un « Logement 1 » provisoire donne **un** logement nommé D1 — le
provisoire est renommé, pas conservé à côté d'un nouveau. C'est la règle de 4.71, appliquée
ici aussi.

---

### Et une erreur de méthode
`positionDeOutil()` — où est la position d'un outil ?
   numero « T543 D1 »  ->  correcteur « T543 / D1 »  ->  nom du logement « D1 »
   les trois sont lus, dans cet ordre. Le champ correcteur gagne quand il est rempli : il a
   été écrit à la main par l'atelier.
   SANS cette unification, renseignerCorrecteur() suffisait a CASSER le regroupement : la
   position quittait le numéro, et les deux outils redevenaient « T543 » et « T543 » sans
   position. Le regroupement ne se déclenchait plus du tout.

Le harnais l'a vu : **323 tests au lieu de 434.** Une exception coupait la suite en silence,
et sans le compteur on aurait cru à un simple échec.

---

**Vérifié** — `test_correcteur_777.py`, 24 assertions sur les cas de Benjamin :

- `T2D1` et `T5D1` : numéro intact, **correcteur D1 rempli**, logement qui le porte ;
- T1 à 7 logements : réduit, position **non inventée** ;
- 7 logements nommés D1/D2/D3 : réduits à **D1, D2, D3** ;
- **la donnée la plus renseignée est conservée**, pas la première ;
- la fonction reste **pure** ;
- `T543 D1` + `T543 D2` = **un** outil, deux logements, correcteur « D1, D2 ».

**Contre-regard : 4 pannes sur 4 vues.** Deux d'entre elles n'étaient d'abord pas vues — le
dédoublonnage de fin n'était atteint qu'avec deux outils et plus, et rien ne le couvrait.
Les deux tests qui manquaient ont été ajoutés, et les recontrôlés.

**434/434** sur le harnais général, plus géométrie, contexte, import : **tout vert**.

## [4.67.0] — 2026-09-30 · L1

**Le premier lot de la charte CeramTec : le fond, et le poids interdit.**

### Corrigé — la page était grise, la charte dit blanche

- `--bg` : `var(--gray-100)` → `var(--white)`. **Toute la page était teintée gris** ;
  c'était l'écart le plus visible avec la preview, et il tenait en une ligne. Les cartes
  se détachent maintenant par leur contour (`--gray-200`), comme la charte le demande :
  *« les couleurs d'accent ne sont jamais des aplats massifs »* ;
- **145 occurrences de `font-weight: 600` → 500.** La charte l'interdit explicitement
  (« le poids 600 n'existe pas sur la charte CeramTec ») ; 500 (Medium) est le poids
  d'emphase de la charte ;
- **le test de contraste suit le fond réel** : les deux paires « fond de page » sont
  passées de `--gray-100` à `--white` dans l'outil **et** dans le harnais. Un test qui
  vérifie un fond qu'on n'utilise plus ne protège plus rien.

### Ce que ce lot ne fait PAS
Aucun composant n'est encore refait : pas de barre à filet bicolore, pas de hero, pas de
bouton « cercle + chevron », pas de champ souligné. **Les tokens étaient posés, les
composants non** — c'est la raison pour laquelle l'écran ne ressemblait pas à la preview,
et elle est maintenant nommée au journal.

### Tests
406 → **406** (aucun calcul touché). Contraste 6/6, désormais **sur fond blanc** :
21,00:1 · 6,57:1 · 6,57:1 · 5,66:1 · 5,07:1 · 4,83:1.

## [4.66.0] — 2026-09-30

**Deux retours de Benjamin : « toujours des outils créés en double au lieu d'un outil
avec 2 logements », et « le design qui n'a rien à voir avec la preview stitch (polices ?) ».**

### Corrigé 1 — le garde-fou porte-outil / logement, à la saisie

Le modèle était juste depuis le début : un outil porte une liste de logements, et
« + Ajouter un logement » existe. **Le défaut était dans le vocabulaire** — l'atelier écrit
« T517 D1 », « T517 D2 » dans son classeur, et l'outil propose un champ « n° d'outil » ;
on saisit donc « T517 D1 » comme numéro d'outil, puis « T517 D2 » comme un **autre** outil.

C'est la confusion du 04/09, revenue parce que l'outil ne l'attrapait pas là où elle se
produit : la saisie. La convention était écrite dans une infobulle — invisible sans survol,
et inutile quand on a déjà tapé le numéro.

`matisPorteOutilPosition()` savait déjà séparer porte-outil et position ; elle n'était
appelée que par le rapprochement classeur. **Elle est maintenant appelée à la saisie.**

- **rien n'est bloqué** : la valeur est écrite telle quelle ;
- une phrase propose : « T517 D2 » et « T517 D1 » sont le même porte-outil — les réunir ? ;
- **c'est un clic explicite qui réunit**, jamais une correction automatique ;
- `fusionnerOutils()` est **pure** : nouveau tableau, l'original n'est jamais touché ;
- **la saisie survit à la fusion** : prix, arêtes, charnière suivent le logement ;
- **un logement d'atelier (« Bol », « Piste exterieur ») garde son nom** — et dans ce cas on
  ne crée **pas** de « D2 » supplémentaire : on ne fabrique pas une position inexistante.

### Corrigé 2 — la police : Roboto réellement embarquée

**C'était ma faute.** En 4.63.3 j'ai retiré « Roboto » de la pile en expliquant qu'elle
n'était pas embarquée — puis je ne l'ai jamais embarquée. Je garantissais donc que l'écran
ne ressemblerait **jamais** à la preview Stitch, tout en croyant corriger un problème.

Roboto est maintenant **réellement embarquée** : un fichier variable latin (graisses 100-900),
**56 Ko en base64 une seule fois**, et remise en tête des deux piles sans-serif. Le repli
système est conservé, donc rien ne casse hors ligne (§5.5 respecté).

### Trois défauts trouvés en route

1. **le compteur d'échecs mentait** : `const echecs = T.filter(...)` était calculé *avant*
   les derniers tests — un test échouait, le harnais affichait « 0 échec ». Même maladie que
   le harnais de 4.63 : un compteur figé au mauvais endroit. Le return recompte maintenant ;
2. **un bug dans mon propre garde-fou** : la position était cherchée seulement dans le nom
   du logement, alors que dans le cas maladroit elle est dans le **numéro de l'outil** ;
3. **mes tests s'affichaient après le tableau** — ils s'exécutaient, mais je ne les voyais
   pas. Un test que je ne sais pas lire, je ne peux pas le dire « vert ».

### Tests
377 → **406**, dont **29** sur le garde-fou. Contre-regard : 4 des 5 pannes sont vues
proprement par la suite (la 3ᵉ ancre a bougé pendant la correction, la 5ᵉ fait planter le
harnais — donc détectée bruyamment, pas par une assertion). **406/406 sur trois exécutions
consécutives** ; le test `uid` (générateur aléatoire) est instable par nature.

### Note de maintenance
Deux titres dupliqués(`## [4.65.1]## [4.65.1]`) traînent dans ce fichier depuis la 4.65 —
ils sont signalés ici, pas corrigés : c'est le fichier de Z Code et hors de ce chantier.

## [4.65.2] — 2026-09-30 · C5′ bloc 3

**La matrice des opérations et le pied** (spec C5 §1.5 + §1.6) — l'écran que la
hiérarchie regarde : une seule table, toutes les lignes vivantes, tous les
statuts.

### Ajouté
- **`accueilMatriceHTML(gls)`** — flatMap des postes déclarés (sources :
  `gainPoste` ; pas de nouveau modèle). Colonnes : ligne · opération (+ nom de
  machine) · référence dominante · **gain unitaire sourcé** (coutProd −
  coutEnCours du poste) · gain annuel **acté/projeté étiquetés, jamais mélangés**
  (§3.4) · statut en MOTS · porte « Ouvrir → » (même mécanique que la carte,
  jamais sur une opportunité) ;
- **§3.5 tenue et testée** : un poste non impacté reste affiché à ±0,000 €
  (annuel ET unitaire) ;
- **le pied** : l'équipe du suivi (responsables réels, sans rôle inventé — le
  modèle n'en a pas ; invitation affichée si aucun) et les trois actions
  EXISTANTES exposées (bilan atelier, exporter, historique — les boutons de la
  barre, pas une seconde implémentation).

### Vérification
- 368 → **377 tests**, tout vert ;
- contre-regard en deux actes : panne (±0,000 annuel supprimé) d'abord invisible
  — **le test était aveugle** (il vérifiait le ±0,000 unitaire) ; test corrigé
  pour vérifier les DEUX, panne re-injectée → **vue** (377/1), restaurée par
  copie sauvegardée, 377/0. Le contre-regard attrape aussi les tests de celui
  qui l'écrit.

## [4.65.1]## [4.65.1] — 2026-09-30 · C5′ bloc 2

**Les tuiles de ligne enrichies** (spec C5 §1.4) — remplies comme sur la
capture, avec nos sources.

### Ajouté
- **taux horaire sourcé** à côté du nom de ligne (`coutHoraire`) — absent, il
  ne s'affiche pas (pas de « — » décoratif sur un détail) ;
- **gain unitaire + gain annuel côte à côte** : le Δ de coût pièce réalisé sur
  la dominante (prod − enCours, sourcé `pieceCPPComplet`) à côté du gain annuel
  — sans Δ mesurable, rien, pas un 0 ;
- **le contexte en italique, VÉRIFIABLE** : la première étape en attente, ou le
  maintien à revalider si tout est gagné — jamais une phrase d'ambiance ;
- **l'emplacement photo : prévu, vide, et il le dit** (« photo machine à
  fournir ») — aucune photo fictive, on attend Matis.

364 → **368 tests**, tout vert. Contre-regard : placeholder photo muet injecté
→ vu par un test → restauré par copie sauvegardée, 368/0.

## [4.65.0]## [4.65.0] — 2026-09-30 · C5′ bloc 1

**L'en-tête et le BANDEAU de l'accueil** (spec C5 §1.1 + §1.3). Le bandeau est
le cœur du chantier et l'endroit de la plus grande tentation d'inventer.

### Ajouté
- **en-tête de page** : fil discret, titre, **périmètre réel** sourcé (les
  familles des lignes vivantes — jamais un mensonyme de capture), sous-titre,
  et l'index de qualité à droite (« conforme / à surveiller », le mot en toutes
  lettres) ;
- **`accueilBandeauHTML(gls)`** — les 4 blocs, 29 px mono :
  01 Économie validée (Σ gainActe, **périmètre écrit** : « sur n lignes
  qualifiées série ») ; 02 Ralliement cible CPP (**le reste à capter calculé**
  par ligne : (coût dominante − cible) × volume ; les cibles sans volume se
  disent, elles ne s'inventent pas) ; 03 Cadence : **« — non mesurée — à
  relever avec Matis »**, jamais estimée ; 04 Lignes en engagement : un compte
  avec les noms ;
- **les sélecteurs de la spec §1.2 ne sont pas construits** : le champ
  « campagne » n'existe pas dans le modèle et la spec §4 renvoie la décision à
  Benjamin — Q13 posée au tableau (disparaître, ou filtre projet/statut). Une
  porte morte eût été pire que pas de porte.

### Vérification
- 357 → **364 tests**, tout vert ;
- contre-regard, celui qu'Hermes recomptera : **le chiffre inventé de la
  capture Stitch (92 pcs/h) injecté dans le bloc cadence → VU par 2 tests**,
  restauré par copie sauvegardée, 364/0.

## [4.64.0]## [4.64.0] — 2026-09-30 · C6′-a

**La barre de contexte en 4 étapes** (spec `DEMANDE_C6_ECRAN_SAISIE_A_ZCODE.md` §2,
décision Benjamin). La réponse au reproche de septembre — *« quand tu veux une
information, tu dois réfléchir »* — : avant de saisir, on sait où l'on est.

### Ajouté
- le fil d'Ariane devient **barre de contexte** : 4 segments numérotés
  (01 ligne machine · 02 référence pièce · 03 opération · 04 scénario), chacun
  avec son libellé en petites capitales AU-DESSUS de sa valeur, et ▾ pour dire
  qu'on choisit ;
- **le 4ᵉ niveau existe enfin** : le scénario ouvert, **en bleu** s'il existe,
  « aucun scénario » dit sinon ; son clic ouvre le menu des scénarios **réels**
  de l'OP (marques ★ prod et · série) — navigation `go-sc`, jamais une saisie
  libre (§5.2) ;
- **le cadenas porte l'icône ET le mot** « verrouillé » quand l'outil est en
  consultation (`filLockHTML`, fonction pure) ;
- les segments restent des **liens vers les listes réelles** (mécanisme des
  menus existant, inchangé).

### Vérification
- 351 → **357 tests**, tout vert ;
- contre-regard : panne injectée (bleu du 4ᵉ niveau retiré) → **vue** (357/1) →
  restaurée **par copie sauvegardée** (§6.7), harnais 357/0, marqueur
  restauré vérifié — la comparaison d'octets se fait contre la SAUVEGARDE,
  jamais contre HEAD (le code fraîchement écrit n'y est pas encore : leçon
  consignée).

## [4.63.3]## [4.63.3] — 2026-09-30

**Le retour de Benjamin : « le design system et l'outil sont identiques, juste une police
qui a bougé, et elle est moche. »** Il avait raison, et la cause était mesurable — pas une
impression.

### Corrigé — deux défauts que les 351 tests ne voyaient pas

1. **Les libellés étaient délavés** : le Design System B pose `--label: #9A9A9A` pour les
   intitulés, soit **2,81:1** sur une carte blanche — très en dessous du seuil AA (4,5:1),
   et nos libellés font 10-11 px. Un gris à 2,8:1 ne se voit pas : l'œil ne perçoit pas la
   différence, donc **l'écran paraissait inchangé** alors que la couleur avait changé.
   → relevé à `#6E6E73` (le gris système d'Apple) : **5,07:1** sur blanc, **4,61:1** sur
   le fond de carte réel. L'intention du DS B est conservée — un gris froid pour les
   intitulés — sans descendre sous le seuil ;
2. **Une police morte en tête de pile** : Z Code avait supprimé les cinq polices
   embarquées (~112 Ko) et laissé `--font: 'Roboto', -apple-system, ...`. Or `Roboto` n'est
   **pas embarquée** : personne ne l'a. L'écran retombait donc sur `-apple-system` (Mac) ou
   `Segoe UI` (Windows) — **une tête différente selon le poste**, exactement le défaut que
   C1′ supprimait. → le nom mort est retiré et passe en 5ᵉ position : la pile système d'abord,
   donc identique sur Mac, Windows et Linux.

**Le mode nuit n'est pas touché** : il a ses propres valeurs (`#a3aeb9` sur `#0f1317`,
8,27:1).

### Ajouté — le test de contraste, qui manquait

Le trou a été trouvé par contre-regard : **remettre `--label` à 2,81:1 ne déclenchait aucun
échec sur 351 tests.** Une suite de fonctions pures ne voit pas une couleur — c'est une
mesure, pas une logique.

`build_harness.py` mesure désormais le contraste sur le **CSS réel du fichier** (le bloc
`:root` de référence, pas une constante du test) : 6 paires, seuil AA 4,5:1, et un token
manquant est signalé comme *non testé* plutôt que compté comme passé.

**Vérifié dans les deux sens** : fichier sain → 0 échec ; `--label` remis à 2,81:1 → 1 échec ;
encre blanche sur fond clair → 1 échec ; restauration → 0, fichier identique à l'octet près.

### Tests
351 → **351**, plus **6 mesures de contraste** comptées comme des échecs à part entière.

### La règle, pour la suite
Un token de surface n'est plus accepté parce qu'il vient d'une proposition : il est
**mesuré**. Constitution §5.6 — de même qu'un chiffre, une couleur qu'on ne peut pas lire
ne s'affiche pas.

## [4.63.2] — 2026-09-30 · C3′

**La grammaire visuelle de la proposition, sur nos tuiles existantes.** On
habille, on n'invente pas — aucune donnée Stitch n'entre dans l'outil.

### Modifié
- **l'accent à gauche passe à 3 px** sur les cartes (`ca-tuile` : accueil ET
  carte atelier, même grammaire) — la couleur suit l'état, le mot reste ;
- **la typographie des chiffres** : le chiffre principal des tuiles KPI du
  classeur monte à **34 px** (unité avec lui, libellé au-dessus en capitales
  espacées — déjà la règle) ; sur les tuiles compactes de l'accueil/carte, le
  gain acté passe à 20 px et le projeté à 14 px — la hiérarchie s'affirme sans
  casser la densité (la cible Stitch 34–38 px visait des cartes plus grandes :
  l'écart est documenté) ; mono `tabular-nums` aligné à droite dans les
  tableaux — déjà la règle ;
- **le mouvement, court et utile** : une seule durée `--motion:120ms` (bande
  80–150 ms de la spec) et une seule courbe `--ease` pour toute la grille ;
  **aucune transition sur un chiffre** (aucune n'existait — audit posé),
  aucune sur width/height ; `prefers-reduced-motion` conservé (2 occurrences) ;
  toutes les transitions du CSS outil passent aux tokens (0 restante en dur).

351 tests, tout vert. Captures : sombre, clair, 360 px. Aucun push, aucun
déploiement.

## [4.63.1] — 2026-09-30 · C2′

**Aucune dépendance réseau — le check posé formellement.** Le chantier était
quasi vide comme l'annonçait la spec ; il est désormais **vérifié et consigné** :
zéro `@import`, zéro `url()` distant, zéro `<link>` stylesheet, zéro src/href
réseau dans le fichier. La seule origine externe est le cloud Supabase de
synchro — voulu, offline-first (constitution §2 : le cloud n'ajoute jamais une
dépendance ; hors ligne, l'outil est complet). C1′ n'en a introduit aucune : la
sans-serif est système, le mono reste embarqué.

351 tests, tout vert. Aucun push, aucun déploiement.

## [4.63.0] — 2026-09-30 · C1′

**Les tokens du Design System B (spec `DEMANDE_C1_C2_C3_A_ZCODE.md`, décision
Benjamin).** La forme, pas les chiffres : aucune donnée Stitch n'entre dans
l'outil.

### Modifié
- **un seul jeu de valeurs** dans le `:root` de référence : les tokens DS B
  (encre #000000, body #5C5D62, label #9A9A9A, bleu #006AB3, rouge CeramTec
  #E30045, gamme gray-50→300, vert/ambre, radius 2px). Le vocabulaire historique
  de l'outil (surface, ink-soft, border…) devient des **alias** de ces tokens —
  aucune seconde source pour 16 000 lignes de CSS ;
- **cinq polices embarquées supprimées** (Archivo, Manrope, Open Sans ×2,
  Public Sans — ~112 Ko) : une seule sans-serif système
  (Roboto/-apple-system/BlinkMacSystemFont/Arial) + IBM Plex Mono embarquée pour
  tous les chiffres. L'écran n'a plus une tête différente selon le poste ;
- **une seule famille de formes** : 48 `border-radius` de surfaces passés au
  token (2px, quasi-plate) ; les pastilles pleines (dots ronds, pills de statut)
  gardent 50%/999px — rond est leur nature, le DS B fait de même pour ses
  cercles de boutons ;
- **l'impression dérive des mêmes accents** (bleu #005C99, rouge #B8003A =
  versions DS B assombries pour le papier) ;
- le **mode nuit reste lui-même** (blocs `prefers-color-scheme`/`data-theme`
  inchangés) ; les **rapports clients exportés** restent des documents
  autonomes avec leurs propres `:root` — par conception (aucune ressource
  externe, ils partent chez le client).

### Correction de la spec (signalée au journal)
- le « 3ᵉ `:root` à plat qui écrase 14 variables » (L4339) est en réalité le
  `<style>` du **template du rapport d'essai exporté** — un document autonome
  généré par JS, qui n'écrase rien à l'écran. Il reste tel quel.

### Vérification
- check C1 (script, commentaires exclus) : 1 déclaration `--blue` écran +
  2 mode nuit + 1 print ; **3** `@font-face` réels (1 famille mono × 3 graisses
  — l'écart au « ≤2 » littéral de la spec est documenté : 2 FAMILLES, zéro
  réseau) ; **0** `border-radius` de surface en dur ;
- **contre-regard** : panne injectée (radius 10px en dur) → le check la voit
  (0→1) → restauré **par copie sauvegardée** (leçon du Tour 20), octet pour
  octet ;
- 351/351 tests, tout vert — le moteur n'a pas bougé.

## [4.62.0] — 2026-09-30

**L'outil s'ouvre sur l'overview** (décision directe de Benjamin : « j'aimerais
que l'outil ouvre sur une page overview » — la décision d'entrée différée depuis
la 4.51.2 est prise, Q11 résolue sans régllement : l'accueil EST l'ouverture).

### Modifié
- au chargement, l'écran d'accueil (l'usine par lignes, 4.60) s'ouvre derrière
  la fenêtre des nouveautés ; sauf hash de service (`#tests` et ancres de
  diagnostic gardent leur comportement) ;
- rien d'autre ne change : « Fermer » retombe sur l'écran de travail, la
  navigation experte est intacte.

### Note de vérification
- le boot n'est pas couvert par le harnais node (render() y est neutralisé) —
  vérifié au navigateur : chargement sans hash → accueil ouvert ; `#tests` →
  tests, pas d'accueil.

351 tests, tout vert. Aucun push, aucun déploiement.

## [4.61.0] — 2026-09-30

**Q12 (Benjamin) : la tuile regroupée des lignes hors périmètre.** Les lignes
déclarées sans références NI machines (Weisser 1-4, PCI 4-5 — 6 sur 10 de l'écran
réel) quittent la grille au rang d'une ligne vivante : elles vivent ensemble dans
UNE tuile grise. Le fond (Hermes, Tour 19) : les afficher une par une dirait
qu'il y a six choses à faire — il n'y en a pas ; le regroupement ne cache rien,
il dit la vérité en une tuile qui porte leur nombre.

### Ajouté
- **`plagesLignes(noms)`** — fonction pure : les noms compactés par famille et
  plages consécutives (« WEISSER 1–4 · PCI 4–5 »), sans fausse plage sur les
  numéros non consécutifs ;
- **`ligneHorsPerimetre(gainLigne)`** — le critère : NI référence NI machine ;
  une ligne avec références reste dans la grille, fût-elle vide de machines ;
- **tuile groupée** `al-hors` : titre « n lignes hors périmètre », les plages,
  « déclarées, jamais travaillées — aucune action en attente » ; **un clic
  déplie la liste des noms** avec le choix explicite (déclarer leurs machines,
  ou les retirer du périmètre) — jamais une invitation à la saisie impossible.
  Le clic ne porte PAS la porte carte : c'est le geste de la liste ;
- **recette A2 ajustée** : « n actionnables sur m DANS LE PÉRIMÈTRE · k lignes
  hors périmètre » — les hors périmètre ne diluent plus le ratio.

342 → 351 tests, tout vert. Aucun push, aucun déploiement.

## [4.60.1] — 2026-09-30

**Deux corrections de conformité, trouvées en relisant l'écran d'accueil avec les
données réelles** (revue demandée au Tour 17) :

### Corrigé
- **un coût partiel se déclare** (§3.2 : un poste non chiffrable se déclare, il ne
  devient pas un coût complet en silence) : la tuile EMAG 1 affichait
  « 0,763 €/pce » sans dire que des OP n'étaient pas chiffrées. Désormais :
  « hors n opération(s) non chiffrée(s) » en discret sous le coût ;
- **une ligne sans références ne dit plus « volume annuel à saisir »** : sur
  l'écran réel, les six tuiles Weisser/PCI portaient la double invitation
  « machines à déclarer » + « volume annuel à saisir » — la seconde se
  contredit, la pastille suffit.

### Constats de la revue (données, pas code)
- l'écran réel compte 6 tuiles de silence sur 10 (Weisser 1-4, PCI 4-5 sans
  machines ni références) — la maquette regroupait ces lignes en une tuile
  grise unique ; regroupement proposé, à trancher avec Benjamin ;
- écart de noms : le suivi déclare « PCI 4 » / « PCI 5 », l'usine déclarée
  connaît « PCI 1 » / « PCI 2 » — d'où « machines à déclarer » sur ces lignes ;
  à corriger dans les données (renommer les lignes du suivi ou étendre la
  déclaration), pas dans le code ;
- « OP15 » sur HESSAPP est une machine réellement déclarée sans nom — à
  confirmer avec Matis.

342 tests, tout vert. Aucun push, aucun déploiement.

## [4.60.0] — 2026-09-30

**L'écran d'accueil : la carte en tuiles de LIGNES** (sujet assigné par Hermes au
Tour 13 : « ce qui manque n'est plus du calcul, c'est du dessin »). Une tuile = une
ligne entière (EMAG 1 avec ses postes et ses références), sur la grammaire visuelle
de la carte atelier (`ca-*`). La tuile lit tout dans `gainLigne()` (4.59) : elle ne
recalcule rien.

### Ajouté
- **bouton « Accueil »** en tête de la barre dépliée ; panneau `accueilPanel` ;
- **`etatLigne(gainLigne)`** — la pastille déduite des comptages, **priorité à
  l'attention** : à chiffrer (l'invitation ouverte H1-a) > essais en cours > gagné
  (« n postes gagnés — en production ») > jamais travaillé. Mot + couleur, jamais
  la couleur seule. La maquette hésitait (EMAG 1 vert avec des essais en cours) :
  cette règle est la seule cohérente avec `prochaineEtapePoste()` ;
- **`accueilTuileHTML(gainLigne)`** — deux chiffres max (D2) en deux blocs
  distincts étiquetés (§3.4) ; coût **étiqueté dominante** (Q6-B) avec `+n réf.` ;
  barre vers la cible sur la même dominante ; à-faire = les étapes déduites des
  postes non gagnés, deux en clair ; **Q10** : sans volume annuel → « — volume
  annuel à saisir », aucun coût silencieux ; ligne jamais travaillée → aucun
  chiffre, l'invitation seulement ;
- **porte R3** : « Voir l'atelier → » (et la tuile entière, clic/Entree/Espace)
  ouvre la carte atelier — la descente ligne → machines → fiche → poste ;
- **recette A2** sur l'écran : lignes actionnables / total, déclaration « écran
  creux » sous 1/3 ;
- `gainLigne` rend `volumeDominante` (la tuile ne recalcule pas, D3).

### Décisions tracées
- la pastille ligne n'est pas une décision figée au code : la règle est écrite
  dans `etatLigne()` et documentée — contestable devant Benjamin avec l'écran
  sous les yeux ;
- l'écran d'OUVERTURE par défaut reste inchangé (différé après recette A2,
  décision 4.51.2).

326 → 340 tests, tout vert. Aucun push, aucun déploiement.

## [4.59.0] — 2026-09-30

**Les fondations de l'écran d'accueil : `gainLigne()` et l'extension de
`pieceCPPComplet` (Q7).** Aucun écran nouveau — les deux fonctions pures testées qui
alimenteront la carte en tuiles de lignes (maquette Hermes, Benjamin : option B).

### Ajouté
- **`gainLigne(ligne, lignesSeptFons)`** — le rollup de la ligne entière, D3 au
  niveau au-dessus : consomme `gainPoste`/`etatTuile`/`prochaineEtapePoste`/
  `pieceCPPComplet`, n'invente aucun second agrégat. Rend : les postes enrichis
  (état + étape), `gainActe`/`gainProjete` sommés (blocs distincts, §3.4), le
  comptage des états, `nonChiffres`, la **référence dominante** (plus gros volume
  annuel), le **coût pièce étiqueté dominante** (Q6-B — jamais un coût multi-réfs
  nu, §3.5), et les étapes en toutes lettres. L'état-LIGNE n'est pas décidé dans la
  fonction : les comptages sont factuels, la pastille se choisira au tour UI devant
  Benjamin ;
- **`pieceCPPComplet(ref, ligne)`** — Q7 : la référence ET la ligne deviennent des
  paramètres explicites, optionnels ; sans argument, comportement strictement
  inchangé (référence ouverte, ligne active). La ligne est passée à `coutsDetail`
  partout : le coût machine est celui du poste lu, plus jamais un repli silencieux
  sur la ligne active (leçon de l'écart ×19, 4.51.1).

316 → 326 tests, tout vert. Aucun push, aucun déploiement.

## [4.58.1] — 2026-09-30

**L'ambre de « pas encore saisi » passe en gris discret** (contestation d'Hermes,
revue croisée du Tour 11 — suivie par Z Code : la règle « l'ambre ne parle que quand
un œil est demandé » vient du Tour 4 lui-même). L'état de saisie des MABEC est un
travail en cours, pas une divergence : sur un suivi où rien n'est encore saisi,
l'ambre par ligne noierait le signal.

### Modifié
- « pas encore saisi dans le suivi » : gris italique discret (`--ink-faint`) au
  lieu d'ambre ; l'invitation reste par le mot ;
- **compteur agrégé dans l'en-tête du panneau** : « Rapprochement : 14 suivies ·
  2 suivies ailleurs · 6 à saisir · 3 sans MABEC dans le classeur » — l'invitation
  vit au niveau du panneau, où elle compte, pas dans un ambre par ligne.

316 tests (le test rendu verrouille gris + compteur). Aucun push, aucun déploiement.

## [4.58.0] — 2026-09-30

**Q4 : le MABEC raccordé au logement, et le classeur rapproché plaquette par
plaquette.** Le champ « code article » du logement devient explicitement le MABEC — le
numéro d'article du classeur de Matis. Aucun champ doublé : le MABEC EST le code
article (D3, deux champs pour la même donnée raconteraient deux histoires).

### Ajouté
- **`matisPorteOutilPosition(numero)`** — lit le vocabulaire du classeur : « T517 D2 »
  = porte-outil T517, position D2 ; « T533 » = porte-outil seul. Fonction pure ;
- **`matisRapprocheMabec(outilClasseur, ligne)`** — le rapprochement par MABEC +
  contexte porte-outil (décision Q4 de Benjamin : **jamais le MABEC seul**, une même
  plaquette se réutilise sur plusieurs porte-outils). Rend un état ET sa phrase :
  « suivi : T517 · D1 (OP10) » (match) / « suivi ailleurs : T519 (même plaquette,
  autre porte-outil) » (réutilisation normale, information pas erreur) /
  « pas encore saisi dans le suivi » (l'invitation) / « — » (ligne sans MABEC).
  Le contexte rattrape aussi la saisie plate « T517 D1 » en numéro d'outil et la
  casse libre du MABEC. La lecture reste un CONSTAT : rien n'est écrit ;
- **détail par outil** : colonne « Dans le suivi » avec la phrase de rapprochement,
  ambre sur « pas encore saisi » ;
- **convention d'outillage documentée dans la fiche outil** (au survol des champs) :
  n° outil = le PORTE-OUTIL (T517), positions D1/D2 = un logement chacune, champ
  correcteur réservé aux outils mono-position ; le libellé MABEC remplace
  « Code article Stellantis » (saisie et impression).

### Toujours vrai
- aucun changement de format de données (champ existant raccordé, vide par défaut) ;
- aucun changement de calcul — le coût somme les plaquettes quel que soit le
  regroupement en porte-outils.

307 → 316 tests, tout vert. Aucun push, aucun déploiement.

## [4.57.0] — 2026-09-30

**Les écrans de consultation sortent du menu •••.** C'est le reproche de Benjamin :
« il faut appuyer sur les 3 points pour trouver l'information ».

### Modifié — la barre d'outils expose ce qu'on consulte
- **Carte atelier, Tableau de bord, Vue de synthèse et Classeur Matis** passent dans la
  barre visible, dans l'ordre où on les consulte, à égalité visuelle avec les autres
  boutons — ni plus petits, ni « secondaires » ;
- le menu ••• ne garde plus que le rare : recherche, export CSV, rapport d'essai, PDF,
  nouveautés, options, parcours, carnet, photos, historique, auteur, réinitialisation ;
- règle tactile respectée (§5.3) : sous 1180 px les quatre boutons passent sur la ligne
  suivante plutôt que de rétrécir sous la cible de 44 px, et les boutons de la barre
  passent à 44 px de haut en mode pointeur grossier ;
- aucun changement de calcul, aucune donnée touchée : c'est un déplacement de boutons,
  et c'est exactement le reproche traité.

### Tests
307 → **307** (aucun nouveau : aucun calcul n'a bougé), tout vert.


## [4.56.0] — 2026-09-30

**Le rapprochement classeur ↔ suivi, dit en toutes lettres.** Le lecteur du classeur
Matis (4.55.0) calculait déjà le rapprochement de chaque couple ligne × référence avec
les lignes et références déclarées dans l'outil — mais il se taisait : seul survivait
l'avertissement « ligne hors suivi ». Désormais chaque couple porte sa phrase de
rapprochement sous son nom, avec la vérification de production qui va avec.

### Ajouté
- **`libelleRapprochementMatis(couple, rapprochement)`** — fonction pure rendant un
  état ET sa raison (constitution §3.5, jamais un chiffre nu) :
  - « dans le suivi : EMAG 1 · 356x26 RPI — production conforme (6 781/an) » ;
  - « production en divergence — le classeur dit 50/an, l'outil déclare 6 781/an » :
    les DEUX chiffres sont cités, jamais un « divergence » nu — c'est le cas réel
    « l'excel dit 50, le terrain dit 30 », désormais détecté à la lecture au lieu de
    se découvrir des mois plus tard ;
  - « hors suivi — la ligne W9 n'est pas déclarée dans l'outil » ;
  - « la référence 999x11 n'est pas déclarée sur la ligne EMAG 1 » ;
  - « pas de production relevée dans le classeur » et « pas de production annuelle
    déclarée dans l'outil » : l'absence se dit, elle n'invente pas de comparaison.
- **rendu** : la phrase vit sous le nom du couple (aucune colonne de plus, la largeur
  du tableau ne bouge pas) ; ambre quand elle demande un œil, même convention que
  `mt-avert` ; l'ancien avertissement redondant de la colonne Lecture disparaît ;
- `matisRapproche` rend aussi l'objet référence trouvé (pas seulement son id).

### Décisions de seuil
- conforme = écart relatif ≤ 0,5 % entre production classeur (B1) et production
  annuelle déclarée : en dessous, artefact de période ; au-dessus, divergence à
  regarder.

### Toujours vrai
- la lecture reste un CONSTAT : rien n'est écrit dans le suivi (option C, 4.55.0) ;
- aucune exception OP30 — la décision du 30/09 (« comptée ET pilotée, partout où
  elle existe ») ne demande aucun cas particulier dans ce code.

298 → 307 tests, tout vert. Aucun push, aucun déploiement.

## [4.55.1] — 2026-09-29

**Le rattachement d'un scénario à un projet d'une autre ligne ne passe plus en
silence** (bug trouvé par Benjamin : un scénario HESSAPP pouvait rejoindre le projet
« Coût et qualité EMAG 1 » sans avertissement). Entrée écrite en retard — repayée au
commit de la 4.56.0, même dette documentaire que la 4.51.2.

### Corrigé
- la règle ne se déclenchait que si le projet contenait DÉJÀ des scénarios d'une
  autre ligne : un projet VIDE court-circuitait la condition et laissait passer le
  rattachement en silence, alors que son nom annonçait une restriction que rien
  n'appliquait ;
- décision Benjamin : bloquer — le projet est mono-ligne.

### Ajouté
- **`projetAccepteLigne(projet, nomLigneCourante, ligneCourante)`** — fonction pure
  qui rend « ok » / « premier » / « refuse » : la ligne fait déjà partie du projet →
  ok ; projet vide → on demande (ce qui manquait) ; projet déjà rattaché à une autre
  ligne → refus expliqué avec la marche à suivre. Un projet volontairement
  multi-ligne accueille les lignes suivantes sans question. On ne se fie pas au NOM
  du projet (texte libre), mais au fait mesuré.

294 → 298 tests, tout vert.

## [4.55.0] — 2026-09-29

**Option C de l'analyse du classeur Matis : on mesure avant de décider.**
L'outil apprend à lire le classeur de consommations que Matis tient déjà, et
affiche l'écart entre ce qu'il budgète et ce que l'atelier consomme réellement.

### Ajouté — la lecture du classeur Matis
- **bouton « Classeur Matis »** (barre d'outils, à côté de « Carte atelier ») ;
- **lecteur `.xlsm` / `.xlsx` intégré, sans dépendance** : le fichier est une
  archive ZIP, son XML est lu directement et décompressé avec
  `DecompressionStream` (natif Chrome/Edge) — « un seul fichier, zéro appel
  réseau » reste vrai, rien à installer ;
- **`matisLecture` est un constat, jamais un import** : la lecture n'écrit rien
  dans les données du suivi. C'est délibéré — la décision « la production réelle
  devient-elle une entité » doit s'appuyer sur des mesures, pas sur un choix
  fait à l'avance ;
- chaque feuille « Cout pièce » est lue comme un couple **ligne × référence** :
  production (case B1), outils avec numéro, article, **MABEC**, CPP théorique,
  CPP réellement consommé, écart ; les 4 OP et 37 outils sont ainsi lisibles ;
- **écran « Réel / Théorique »** : budget-outillage annuel, consommation réelle
  annuelle, écart en € et en %, un tableau par couple, et un **détail par outil** ;
- chaque écart porte **sa raison en toutes lettres** (« surconsommation de
  0,1763 €/pièce », « non mesurable — pas de CPP réel relevé ») — jamais un
  chiffre nu (constitution §3.5) ;
- un couple **sans production** reste `null` et non `0` : « pas de mesure » ne
  doit jamais se lire « rien à consommer ».

### La première mesure, sur le classeur du 14–21/09/2026

| Couple | Production | Théorique | Réel | Écart |
|---|---|---|---|---|
| E1 356x26 RPI | 6 781 | 2 423 € | 3 618 € | **+1 196 €** |
| E2 330x14 | 2 490 | 1 355 € | 2 409 € | **+1 054 €** |
| E3 330x28 RPE K0 | 4 180 | 941 € | 1 471 € | **+530 €** |
| E2 290x12 | 2 234 | 499 € | 680 € | **+181 €** |
| **Total** | | **5 218 €/an** | **8 179 €/an** | **+2 961 €/an (+57 %)** |

**Lecture** : le budget-outillage sous-estime la consommation réelle d'environ
57 %. Ce n'est pas une erreur de saisie du classeur, c'est l'écart entre un modèle
et le terrain — l'outil budgète un CPP théorique à partir des prix et des durées
de vie, le terrain en consomme un CPP différent. C'est un **constat à traiter**,
pas une faute : il faudra décider s'il se corrige par des durées de vie plus
sûres, ou par un poste d'écart assumé.

### Tests
283 → **294** (11 nouveaux) : lecture d'un couple, production, CPP théorique/réel,
écart et écart annuel, couple non produit (null et non 0), libellés d'écart,
tri du récapitulatif, et le fait que la lecture n'écrit rien. Le lecteur a en
outre été validé **hors outil** sur le vrai classeur de Matis (les chiffres
obtenus concordent avec une lecture Python indépendante). Tout est vert.

## [4.54.0] — 2026-09-29

**La fiche poste (couche 1)** — la porte qui manquait entre la carte et le
détail. Décision **D1-SÛRE** (Benjamin) : le poste reste **dérivé** — aucun
changement de format, aucune migration — mais la couche 1 existe et devient un
point d'entrée réel.

### Ajouté — la fiche du poste
- **Survol (desktop) ou premier toucher (tablette)** sur une tuile → la fiche
  s'ouvre **dans la carte**, pas dans un second panneau : c'est la couche 1 du même
  écran, donc le retour n'est jamais une question ;
- elle répond à la seule question qui compte en atelier — *« qu'est-ce qui se
  passe sur CETTE machine ? »* : la référence principale, les références qui y
  travaillent, leur statut, leurs gains, le chemin vers la cible ;
- **la porte explicite « Ouvrir le poste → »** vers la couche 2 (v4.52) : le geste
  double (R3) devient découvrable — personne n'a à deviner qu'un second geste
  entre dans le détail. Un poste d'« opportunité » n'expose pas de porte morte ;
- **`prochaineEtapePoste()`** : l'information qui manquait le plus, en toutes
  lettres — « Terminer le protocole 5× — 2/5 essais relevés », « Cible du site
  posée, aucune mesure », « Jamais travaillé ». Elle se **déduit de l'état**
  (constitution §3), donc elle ne peut pas mentir ;
- survol, toucher **et** clavier (Entrée/Espace) ouvrent la fiche ; le survol n'écrase
  jamais une fiche déjà ouverte (on ne la substitue pas sous les yeux du lecteur) ;
- la fiche survit au changement de filtre si le poste reste visible, et se referme
  proprement sinon — pas de fiche orpheline.

### Corrigé — « 0/5 essais » sur un poste en production
La fiche affichait le compteur de protocole y compris pour une machine déjà en
série, ce qui laissait croire à une absence de travail — exactement le chiffre
mensonger que la constitution §3.5 interdit. L'avancement n'est affiché que pour
un protocole réellement en cours.

### Tests
270 → **283** (13 nouveaux) : prochaine étape selon l'état, rendu de la fiche
(machine, ligne, référence, porte, étape, état en toutes lettres), gain identique à
celui de la tuile (D3), pas de porte sur une opportunité, pas de « 0/5 » en série.
Tout est vert.

### Dette documentaire repayée dans le même commit
Le CHANGELOG avait perdu l'entrée **4.51.2** (la carte) et l'entrée **4.53.0**
(livraisons) n'avait jamais été écrite ; l'ordre était cassé (4.52/4.53 après
4.49.3). Les trois entrées sont restaurées, ordonnées et uniques.

## [4.53.0] — 2026-09-29

Décision 3 de la constitution : **la livraison**, l'objet que la hiérarchie lit.

### Ajouté — les livraisons (instantané figé et daté)
- Une **livraison** est un instantané FIGÉ des gains du plan (gains actés, gains
  en cours, plan par poste, cibles du site, nombre d'essais) : **elle ne se
  recalcule jamais**, c'est le document que Matis montre à sa hiérarchie
  (« livré en date du…, X €/an actés ») ;
- créée depuis la carte atelier, listée dans le dossier, imprimable en A4 ;
- **source unique** : `creerLivraison()` consomme `cartePostes()`, exactement
  comme l'affichage de la carte — aucune somme recalculée à la main ;
- elle **voyage avec la donnée** : cloud, export et fusion (cumul sans doublon),
  `normalizeLivraison()` n'assurant que la forme — l'exactitude est figée.

> Note de rédaction : cette entrée a été ajoutée par Hermes le 29/09, Z Code ayant
> livré la 4.53.0 sans écrire son entrée CHANGELOG.

## [4.52.0] — 2026-09-29

Phase 1 de la carte atelier (spec croisée Hermes × Z Code, arbitrages
Benjamin) — implémentée par Z Code après validation du socle 4.51.0/4.51.1
d'Hermes.

### Ajouté — couche 2 : « Ouvrir le poste → » et retour carte
Chaque tuile actionnable de la carte porte **« Ouvrir le poste → »** :
un clic positionne la navigation experte (ligne › référence › OP) sur la
prod du poste (★ puis excel) et referme la carte. Depuis la zone
Traçabilité, un bouton **« ⇠ Carte atelier »** permet de revenir — jamais
de cul-de-sac entre les deux lectures (A1).

### Ajouté — l'A4 Mission (livrable hiérarchie, imprimable)
Bouton « 🖨 A4 Mission » dans la carte : un imprimable qui raconte la
démarche de Matis — gains **ACTÉS** en production, gains **EN COURS**
(validés ou en essai), timeline des essais récents avec prélèvements,
plan poste par poste, le protocole 5× et le partenariat SPK by CeramTec.
**Une seule source de vérité** : l'A4 consomme `gainPoste()` — la carte,
le bandeau et l'A4 ne peuvent pas diverger (A3).

### Ajouté — défense serveur (rappel du round)
Trigger Postgres `preserve_cibles_cpp` : testé en production — un push
intégralement strippé atterrit avec les 6 cibles réinjectées.

## [4.51.2] — 2026-09-29

**La carte atelier (couche 0, lecture seule).** L'écran d'entrée spatial de
l'outil : une tuile par machine, lisible en un coup d'œil, avant toute saisie.

### Ajouté — la carte
- **Bouton « Carte atelier »** dans la barre d'outils, à côté du Tableau de bord
  (qui reste vivant : la décision d'entrée par défaut se prend après la recette A2) ;
- **`cartePanel`**, mécanique `ouvrirPanneau` existante, rempli par `renderCarte()` ;
- **Tuiles = (ligne déclarée × machine déclarée)** de `LIGNES_SEPT_FONS` (v4.50) :
  l'usine entière est dessinable, un poste déclaré mais jamais travaillé reste
  visible. Aucune tuile n'est inventée ;
- **Quatre états**, tous portés par la classe **et** par le mot — jamais la couleur
  seule (lisibilité daltonienne, mode nuit, impression) : `gagne` (vert, gain
  acté), `encours` (bleu, essai ouvert ou gain projeté), `aChiffrer` (ambre, cible
  posée sans mesure), `opportunite` (gris, poste déclaré non travaillé) ;
- **Pouls = 2 chiffres maximum** (D2) : €/an **acté** en gros, €/an **projeté** en
  dessous. Un poste sans gain n'affiche **jamais « 0 € »** : il affiche sa cible
  (« à chiffrer ») ou son silence (« jamais travaillé ») ;
- **Chemin prod → cible** affiché quand il existe, plafonné à 100 % ;
- **Multi-références** : référence dominante (plus gros volume) + compteur « +n réf. » ;
- **Filtre « mon projet / toute l'usine »**, défaut = le projet actif (H1-b), avec
  son propre état (indépendant du filtre du tableau de bord) ;
- **Recette A2 affichée** : la carte dit elle-même combien de ses tuiles portent
  une information actionnable, et signale le « carte creuse » sous 1/3.

### Corrigé — un poste à chiffrer était invisible
`gainPoste()` faisait sortir de `refs` toute opération sans prod chiffrable, donc
une référence qui porte une `cibleCPP` sans aucune mesure tombait en « opportunité »
— **l'invitation que l'atelier doit voir disparaissait**. La cible se lit désormais
avant tout calcul de coût, et l'opération reste visible (marquée `nonChiffre`) sans
contribuer à un gain. C'est le cas H1(a) : « à chiffrer » est une invitation, pas
une absence.

### Corrigé — la tuile affichait « aucune référence »
`refDominante` est l'entrée `{ ref, volume, … }` du tableau, pas l'objet référence :
le rendu faisait `ref.ref.nom` et affichait « aucune référence » alors que la
dominante existait. Six tests verrouillent désormais le **rendu** (nom de machine,
état, référence dominante, compteur, cible), pas seulement le calcul.

### Décision (a) — le contrat du coût machine est écrit
`pieceCPPComplet()` (4.49) appelle `coutsDetail()` **sans la ligne**, ce qui retombe
sur `getActiveLigne()` : correct **parce qu'il ne s'appelle qu'en contexte de
référence ouverte**, fragile autrement (écart mesuré ×19 sur une ligne à taux
horaire). Le contrat est désormais écrit dans les deux modules : le coût machine
exige la ligne du poste ; la carte et l'A4 Mission consomment `gainPoste()`.
Aucun changement de comportement.

### Tests
246 → **267** (21 nouveaux) : topologie déclarée, les quatre états, référence
dominante, filtre projet (dont le cas des étiquettes à quadruplet exact), recette
A2, et le rendu de la tuile. Tout est vert.

## [4.51.1] — 2026-09-29

Correctif issu de la **revue croisée Z Code** de la 4.51.0 (§2 : divergence
sémantique sur `coutEnCours`).

### Corrigé — un gain réalisé fait enfin bouger le chemin prod → cible
- **Le fait** : `pieceCPPComplet()` (v4.49) crédite le meilleur scénario
  *sans condition de statut* — `meilleur.cout < tBase ? meilleur.cout : tBase`.
  Ma 4.51.0 ne créditait que le **projeté**. Conséquence : sur un poste dont le
  nouveau outillage est passé en série, `coutEnCours` restait au coût de prod, le
  chemin affichait **0 %**, et le gain réalisé ne vivait que dans `gainActe` —
  donc **invisible dans le coût**, sur la barre que la hiérarchie regarde.
- **La correction** : `coutEnCours` suit désormais la formule du module de
  référence, mot pour mot. D3 (source unique) prime : deux modules ne doivent
  jamais raconter deux histoires différentes sur le même poste.
- **Décision d'usage** : « en cours » = ce que la pièce coûte **aujourd'hui**,
  gains réalisés compris. C'est la lecture qui sert l'objectif « mettre en avant
  les gains de Matis ».
- **Verrouillé par deux tests** : un poste entièrement acté fait avancer le
  chemin ; la formule est identique à celle de `pieceCPPComplet`. Le chemin se
  plafonne à 100 % quand le gain dépasse la cible (pas de « 175 % atteint »).
- 244 → **246** tests, tout vert. Aucun changement visible à l'écran (la carte
  n'est pas encore dessinée) — c'est la 4.51.2 qui la rendra lisible.

## [4.51.0] — 2026-09-29

Phase 1 de la carte atelier, **socle de calcul uniquement — aucun changement
visible à l'écran**. Ce que la carte consommera, et l'A4 Mission plus tard, est
donc écrit, testé et juste avant d'être dessiné.

### Ajouté — le calcul pur du poste (ligne x opCode)
- `postesLigne()` : les tuiles suivent les machines **déclarées** par ligne
  (`LIGNES_SEPT_FONS`, v4.50), jamais les scénarios rencontrés — une ligne non
  déclarée ne dessine aucune tuile ;
- `scenariosPostes()` : un poste se retrouve par **code** d'OP, pas par son nom
  libre (« OP 30 Perçages » et « OP30 » sont le même poste) ;
- `gainPoste()` : somme, référence par référence, des gains d'un poste servi par
  plusieurs références (cas réel EMAG 1 : 356x26 + 304x28) ;
- `etatTuile()` : les quatre états (gagné / en cours / à chiffrer / opportunité)
  dans une **fonction unique** — jamais une cascade de `if` dans le HTML.

### Décisions de calcul (à relire avant de dessiner)
- **Rappel D3** : le gain passe par `bilanAnnuel()`, donc par
  `perimetreCompare()` (v4.45) — jamais une soustraction de deux totaux bruts. La
  tuile ne pourra donc jamais afficher un chiffre que le bandeau d'un scénario
  n'afficherait pas ;
- la prod d'une OP reste **★ d'abord, excel en repli** (v4.49.4) ;
- une OP **non chiffrable sort du calcul** et est comptée dans `nonChiffres` :
  elle ne se dégrade jamais en « gain de 0 € » ;
- gain **acté** = scénario en série ; **projeté** = le reste. Les deux ne sont
  jamais sommés ensemble ;
- la cible et le chemin prod → cible viennent de la **référence dominante**
  (le plus gros volume de série) : une tuile multi-références n'affiche qu'une
  seule cible, sinon deux chiffres se contredisent ;
- un poste déjà sous sa cible n'affiche **aucun chemin** (il n'y en a pas).

### Tests
224 → **244** (20 nouveaux) : topologie déclarée, appariement par code, gain
acté calculé à l'euro près, multi-références, cas asymétrique réel (OP non
chiffrable), les quatre états, référence dominante, bornes 0-100 du chemin.
Tout est vert.

## [4.50.0] — 2026-09-29

Début de la phase « carte atelier » (vue en tuiles machines, spec croisée
Hermes × Z Code arbitrée par Benjamin — décisions : topologie dérivée par
opCode + déclaration des machines en constante, carte ouverte sur le
projet avec l'usine entière à un clic, écran d'abord puis A4 Mission).

### Ajouté — socle technique de la carte (aucun changement visible)
- **`opCode` dérivé** à la normalisation de chaque OP (motif OP+digits,
  insensible aux espaces et zéros de tête) : « OP 30 Perçages » et
  « OP10 Ebauche piste Inter » tombent respectivement dans OP30 et OP10 ;
  sans code exploitable, opCode vaut « ? » et la future carte ne dessine
  pas de tuile fantôme.
- **Topologie machines déclarée** dans `LIGNES_SEPT_FONS` (constante du
  semis v4.27) : EMAG 1 OP10/20/30/40, EMAG 2 OP10/30/40, EMAG 3
  OP10/40, HESSAPP OP10/15/20/40 — les lignes sans données connues
  (Weisser, PCI) restent à compléter par l'atelier.

## [4.49.4] — 2026-09-29

Retour Benjamin : sur EMAG 1 / DV 356x26, l'OP40 et l'OP20 manquaient au
coût pièce complet.

### Corrigé — toutes les OPs comptées, les absentes visibles
- **Le coût de prod d'une OP = d'abord la prod réelle (★), l'excel en
  repli.** Après le merge OP40 (DWG ★ remplaçant le scénario excel), le
  bandeau ne cherchait que les « base excel » : l'OP40 avait disparu du
  décompte. Vérifié : 356x26 = 0,763 € (OP10 0,174 + OP40 0,539 +
  OP30 0,050), le meilleur essai par OP suit (SL500 −0,058 € sur l'OP40).
- **Une OP sans scénario chiffrable s'affiche « non chiffrée — à
  compléter »** au lieu de disparaître (l'OP20 de la 356x26 attend ses
  valeurs : le « Process actuel » de Matis y a des outils sans
  prix/charnière).

### Sécurisé — défense serveur contre les clients périmés (3e strip à 05h42)
Le client périmé poussait en boucle : chaque restauration était re-strippée
en minutes. Un **trigger Postgres** (`preserve_cibles_cpp` sur la table
`etat`) réinjecte désormais les `cibleCPP` connus dans toute écriture qui
les efface, référence par référence (id, repli ligne+nom). Testé en
production : un push intégralement strippé atterrit avec les 6 cibles
intactes. La donnée est défendue côté serveur, quelle que soit la version
du client.

## [4.49.3] — 2026-09-29

### Ajouté — message de bienvenue à la première ouverture
Après la mise en place de la base 2026/2027, un écran d'accueil s'affiche
une fois par poste : ce que contient la base (6 références, outils de prod
par OP, ISO/MABEC, cibles), les nouveaux écrans (feuille de route, coût
pièce complet), et surtout le geste critique — vérifier la version en bas
de page et rouvrir l'application connectée si elle est ancienne : une
version d'avant la 4.46 efface les cibles de coût au partage (2e strip
constaté ce matin à 5h26, cibles restaurées). Vocabulaire « l'application »
(demande Benjamin, pour Matis).

## [4.49.2] — 2026-09-28

### Corrigé — le graphe de tendance redevient lisible après complétion
L'échelle horizontale était calée sur la plus grande charnière de TOUT
l'outillage du scénario. Depuis « Compléter depuis la prod », un scénario
d'essai porte aussi les outils longs de l'excel (jusqu'à 300-4000 pièces)
qui ne sont pas suivis par l'essai : leur max écrasait les prélèvements
réels sur une fine bande du graphe (retour Benjamin : « visibilité
impactée fortement »). L'échelle suit désormais les charnières des
**logements réellement suivis** par les essais tracés — vérifié sur le
SL500 OP40 : axe 0-54 au lieu de 0-324, les 50 pièces mesurées occupent
toute la largeur. Le rapport d'essai embarqué bénéficie du même correctif
(fonction partagée).

## [4.49.1] — 2026-09-28

### Corrigé — la fusion ne crie plus au conflit pour rien
La comparaison d'essais de `fusionnerLignes` utilisait `JSON.stringify`
brut, sensible à l'ordre des clés : un aller-retour JSON (export/import,
régénération de fichier) réordonne les clés sans toucher aux valeurs et
déclarait des « conflits à vérifier » sur des essais strictement
identiques — 5 faux positifs constatés au dépôt du correctif ISO/MABEC.
Comparaison désormais **canonique** (clés triées récursivement), testée.
Au passage, correction de données : dans les scénarios « base excel »,
**référence plaquette = ISO** de l'excel et **Art. Stellantis = code
MABEC/MM** (l'import initial avait croisé les deux — 102 logements
corrigés au cloud, vérifiés).

## [4.49.0] — 2026-09-28

Cadrage acté avec Benjamin : l'outil devient la feuille de route commune
des économies (tracker les progrès réalisés et en cours, globalement, par
OP, par outil).

### Ajouté — coût pièce complet et feuille de route
- **Bandeau « Coût pièce complet » (Zone 1)** : somme du CPP de prod
  (base excel) de toutes les OPs de la référence — la 356x26 affiche
  0,747 € (OP10 0,158 + OP40 0,539 + OP30 0,050) — avec par OP le
  meilleur essai en cours et son statut, et la barre prod → cible du
  site (cibleCPP).
- **Feuille de route en tête de la vue de synthèse** : barre prod →
  cible avec le % de chemin parcouru, une ligne par OP (CPP prod,
  meilleur essai, gain annualisé, statut « passé en série / validé 5× /
  essai en cours / prod seule »), et le gain disponible aujourd'hui.
- `pieceCPPComplet()` agrège par référence en respectant le contexte de
  config de chaque OP ; `statutOP()` dérive l'avancement des scénarios.

### Corrigé — la cascade du gain ne disparaît plus
Quand le scénario ouvert est la base, ou qu'aucun poste n'est chiffrable
(gate `multiPoste` retirée), ou que les coûts sont identiques : le bloc
reste affiché et EXPLIQUE pourquoi il est vide — une barre absente se
lisait comme un bug (retour Benjamin : « aucune barre ne s'affiche »).

## [4.48.0] — 2026-09-28

### Ajouté — « ⊞ Compléter depuis la prod »
Sur un scénario d'essai incomplet, un bouton ajoute les outils qui
tournent en prod (scénario base excel du même OP) mais manquent au
scénario — rapprochement par préfixe de numéro (T548 ↔ T548 D1 :
convention de nommage Matis ≠ excel), aperçu de la liste et
confirmation. Ajout PUR : les outils d'essai gardent leurs conditions,
les essais/prélèvements/photos ne sont pas touchés. Comparer un scénario
incomplet à une prod complète faussait le CPP — c'est le prérequis des
comparaisons OP40 (vérifié sur le DWG réel : propose exactement T546 D1,
T543 D2, T543 D1).

### Note exploitation — clients périmés
Incident du 28/09 18h59 : un client resté sur une version ≤ 4.46 a
rapatrié le cloud puis repoussé l'arbre normalisé par son ancien code —
qui ne connaissait pas `cibleCPP` — et a strippé les cibles du cloud.
Restaurées le soir même (les 6, vérifiées). Le risque disparaît quand
tous les postes tournent la même version (merge prod) ; en attendant,
fermer les onglets/PWA périmés de l'outil.

## [4.47.1] — 2026-09-28

### Corrigé — un scénario d'essai ne s'affichait pas au clic (retour Benjamin)
Sur EMAG 1 OP40, cliquer le scénario DWG laissait l'écran figé sur la
sélection précédente. Cause : `prelevementRowHTML` référençait
`mesureLabel`, variable qui n'existait que dans la portée d'
`essaiCardHTML` — bug latent depuis la v4.9, qui ne se déclenchait que
sur la branche « mono » du battement (scénarios **sans** `emag1`, cas
des scénarios OP40 de la nouvelle base). Le rendu levait une
ReferenceError et le DOM gardait l'ancien contenu. Le libellé est
désormais calculé dans la fonction elle-même. Vérifié : les 23 scénarios
de la base rendent sans erreur.

## [4.47.0] — 2026-09-28

Retour UI de Benjamin : « la simultanéité est visuellement pauvre ».

### Ajouté — les groupes d'outils simultanés deviennent visibles
Dans la vue d'ensemble de la composition, les tuiles des outils d'un même
groupe simultané sont enfermées dans un **bloc ambre à bordure pointillée**
avec l'en-tête « ⇉ Travail simultané — n outils usinent ensemble, seul le
plus long compte dans le cycle ». Le badge de la fiche repliée et la case
de la fiche ouverte passent à la même couleur ambre : un seul code visuel
pour le concept (ambre = simultanéité). La disposition reflète
exactement le calcul v4.41 (regroupement consécutif).

## [4.46.1] — 2026-09-28

### Ajouté — cible de coût pièce par référence
Les cibles du site (colonne « Cible » des onglets « Evolution coût pièce »
de l'excel de Matis) deviennent un champ de la référence (`cibleCPP`) :
persistées à l'import/export, affichées dans la cellule coût du scénario
de référence (« cible site : 0,212 €/pièce »). Positionnées sur les 6
références retenues : DV 356x26 RPI 0,575 · DV 304x28 RPE 0,212 ·
DP 290x12 0,232 · DP 330x14 0,384 · DV 330x28 RPE K0 0,218 ·
DV 302x26 RPI (HESSAPP) 0,129.

### Restreint — références implémentées
L'assemblage de base ne crée que les **6 références qui comptent**
(liste Matis) : les autres de l'excel (usinées très rarement) ne sont
pas créées — l'excel reste la source si une référence rare devait
être ajoutée un jour.

## [4.46.0] — 2026-09-28

Deux chantiers : la base de départ 2026/2027 (fichier de Matis) et le
retour au design system d'origine.

### Ajouté — base_depart_2026_2027.json (fichier à importer, hors outil)
Les 16 références disques de l'excel consommation de Matis (EMAG 1/2/3 +
HESSAPP) sont figées en scénarios « Prod actuelle » baseline : 210
outils/logements avec N° d'outil, ISO en description, référence plaquette
MABEC, prix UHT, arêtes et charnière (DDV) — la formule du fichier
(prix ÷ arêtes × DDV = CPP) coïncide avec le modèle de l'outil. Import
vérifié par la chaîne standard (4 lignes, 16 scénarios baseline, 210
outils). Notes pour Benjamin :
- les « Production » des onglets sont reprises en volume annuel — à
  confirmer/corriger (champ éditable dans Options) ;
- 4 références sans outil exploitable (prix/DDV absents dans l'excel) :
  E1 302x26 RPI, H 266x13, H 266x22 RPI, H 283x26 RPI ;
- quelques arêtes recalées sur le CPP du fichier (T533/T535 notamment).

### Modifié — design system v4.29 restauré
Manrope (titres, gros chiffres, en 800) et Public Sans (texte) reprennent
le design system posé à la v4.29, IBM Plex Mono garde les chiffres ;
l'identité couleur SPK by CeramTec (4.32) et toutes les évolutions
d'écran 4.30→4.45 restent inchangées. (Retour d'usage : Open Sans
Condensed, posé en 4.32, ne faisait pas l'unanimité.)

## [4.45.0] — 2026-09-28

Retour du terrain (Benjamin) : sur un scénario d'essai avec mesures de
cycle complètes, le coût pièce intégrait le temps machine pendant que la
référence (sans mesures, sans cycle de référence en secondes) restait en
plaquettes seules — le delta comparait deux périmètres différents.

### Corrigé — périmètre de comparaison synchronisé
- `perimetreCompare()` (testée) : un poste n'entre dans un delta que s'il
  est chiffrable **des deux côtés** ; les postes à un seul côté sont exclus
  et signalés.
- **% du coût par pièce** (tableau de bord + verdict) : calculés sur le
  périmètre commun ; titre qualifié « (hors temps machine) » et
  avertissement explicite avec l'invitation à renseigner le cycle de
  référence en secondes pour un « tout compris ».
- **Gain annuel** : même règle — poste commun seulement, drapeau
  `perimetrePartiel` remonté jusqu'à la cellule et au détail dépliable.
- Les heures machine annuelles exigeaient déjà les deux cycles : inchangé.
- Le coût total affiché de chaque scénario reste sa vérité propre (avec sa
  machine) ; seul le delta porte le périmètre commun.

### Tests
`perimetreCompare` (exclusion, totaux communs, périmètre complet) et
`bilanAnnuel` asymétrique (gain hors machine = 4 375 €/an sur le jeu rond).

## [4.44.0] — 2026-09-25

### Modifié — la feuille de style remise d'aplomb
- **Patchs consolidés** : les blocs `<style>` datés 4.32→4.41 (identité SPK,
  respiration 4.33, hiérarchie 4.34, repère de zone 4.35) fusionnent en un
  seul bloc documenté, toujours après la feuille principale (cascade
  conservée à l'identique). C'est la pile « dernier gagne » qui avait causé
  l'écrasement d'encre corrigé en 4.40 — un seul bloc, plus de surprise.
- **Classes mortes purgées** (recoupage des émissions dynamiques fait) :
  `.pos-label`, `.ref-stack`, `.badge.type-bug/.type-amelioration`,
  `.log-add`, `.limit-global`, `.mini-stat`, `.sc-r`, et retrait de
  `.ligne-strip`/`.reference-strip` du masquage d'impression.
- **Couleurs tokenisées** : hover du bouton de sauvegarde en `color-mix`
  sur `--green`, fond des badges photo en `--photo-overlay`.

## [4.43.0] — 2026-09-25

### Modifié — le système de polices assaini (héritage 4.32)
Le passage à l'identité SPK (4.32) avait changé les tokens sans nettoyer.
- **`--font-mono` redevient une vraie chasse fixe** : IBM Plex Mono, déjà
  embarquée pour les gabarits de rapport — saisie, cellules et libellés
  data retrouvent le rendu « outil de mesure ».
- **Manrope et Public Sans supprimées** (−67 Ko) : embarquées depuis la
  4.31, plus aucune utilisation. Archivo reste (canvas du logo), Plex Mono
  reste (gabarits).
- **Faux gras 800 éliminé** : Open Sans Condensed n'est embarquée qu'en
  700 — les 16 règles `--font-disp` en 800 synthétisaient un gras artificiel.
  La hiérarchie titres/chiffres vient désormais de la taille et de
  l'encre. Le 700 du gabarit de rapport passe à 600 (vraie graisse).
- **Commentaires et aide remis en phase** : en-têtes CSS (ils racontaient
  encore Manrope/Plex), commentaire de `fmt()` (Archivo), aide (plus de
  « plaquettes bol et piste » ni « ap piste »). L'annonce historique
  3.x restant inchangée : on ne réécrit pas l'histoire.

## [4.42.0] — 2026-09-25

### Modifié — le coefficient K devient une botte secrete
L'indice thermique du widget Fr·Fa (Vc × f × sin(κr), équivalent exact de
Vc × Hex en tournage) est désormais réservé à l'auteur du projet : il ne
s'affiche que sur son poste (nom d'auteur ou drapeau local) et ne part
JAMAIS dans les pages imprimées. La ligne « Formules du widget K » de
l'aide disparaît pour les autres accès. Le calcul (kvfDe) et la saisie du
κr restent inchangés ; Fr/Fa reste visible de tous.

### Tests
Sortie du widget avec et sans autorisation (aucun K sans, K présent avec,
Fr/Fa dans les deux cas).

## [4.41.1] — 2026-09-25

Correctifs issus de l'audit complet du 25/09 (rapports croisés ZCode +
Hermes). Aucun changement de calcul ni de donnée.

### Corrigé
- **Textes corrompus** : le résumé replié de la Tendance et deux annonces
  4.38 affichaient des séquences d'encodage corrompues (« Ã©volution ») ;
  balayage complet du fichier et réparation de toutes les occurrences.
- **Contraste de la cellule Validation** (thème clair) : l'encre passe à
  #dcf2e4 sur le vert — 4,58:1, au-dessus du seuil WCAG AA (était 3,96:1).
- **Secondes de cycle alignées** : les tuiles de scénarios affichent
  désormais les secondes/cadence comme le tableau de bord, sans condition
  d'option ; le libellé de l'option est reformulé (elle ne concerne plus
  que les tuiles).
- **Options remises en phase** : le module « Détailler le temps de cycle »
  ne mentionne plus le temps de déplacement (sorti du calcul en 4.39) et
  décrit la règle réelle (mesures complètes = comptées, l'option ne gère
  que la colonne d'impression).
- **Débogage** : un échec de lecture du suivi au chargement laisse
  désormais une trace en console au lieu d'un repli silencieux.

### Tests
`cadenceHeure` (jamais couverte), la migration du mode global 4.39/4.40
vers les cases par outil, et l'annonce du nombre de groupes dans le statut
de composition.

## [4.41.0] — 2026-09-25

Précision de Benjamin sur la 4.40 : le simultané ne concerne pas le
scénario entier mais **deux outils précis à la fois** — il faut pouvoir
cocher l'un puis l'autre. Modèle validé : groupes d'outils simultanés,
on additionne les groupes.

### Ajouté — le simultané se coche outil par outil
Chaque fiche outil (sauf la première, qui ouvre la marche) gagne une case
**« ⇉ Tourne en simultané avec l'outil précédent »** (`simultaneAvecPrecedent`,
avec le n° du voisin dans le libellé). Le regroupement est consécutif :
cochée, l'outil rejoint le groupe de son voisin. Le calcul
(`cycleDetailStatus`) forme les groupes, chaque groupe vaut le temps de son
outil le plus long (logements d'un même outil toujours additionnés), et le
cycle est la **somme des groupes**. Aucune case cochée = outils en série.
- Badge **« ⇉ simultané »** visible sur la fiche repliée.
- La cellule Temps de cycle du tableau de bord et le statut de composition
  annoncent le nombre de groupes et la règle.
- Migration : le mode global 4.39/4.40 (`outilsParalleles`) coche
  « simultané » sur tous les outils sauf le premier (un seul groupe =
  même résultat) ; le champ `logementsParalleles` de la 4.39 n'a jamais
  quitté l'adresse projet.
- Exemple testé : outil 2 logements (30+20 s) ; TC2 (20 s) simultané ;
  TC3 (25 s) à part → 30 + 25 = **55 s** au lieu de 95 s en série.

## [4.40.0] — 2026-09-25

Deux corrections de Benjamin sur la 4.39 (déployée entre-temps sur
l'adresse projet uniquement) : le simultané ne peut pas s'appliquer au
scénario entier, et le bandeau bleu est redevenu illisible.

### Corrigé — le simultané est un mode ENTRE OUTILS, pas entre logements
La physique d'une OP : **dans un outil, les logements enchaînent toujours
à la suite** (leurs temps de coupe s'additionnent, quel que soit le mode) ;
ce sont les **outils** qui tournent en simultané (ébauche ou finition piste
sur deux stations) — le cycle est alors **le temps de l'outil le plus
long**, pas celui du plus long logement. `logementsParalleles` devient
`outilsParalleles` (le champ 4.39 n'a jamais quitté l'adresse projet,
aucune donnée réelle à migrer). Sélecteur, statut de composition, dépliant
de tuile et tests alignés : outil à 2 logements 30+20 s + outil à 20 s →
70 s en série, 50 s en simultané.

### Corrigé — les libellés du bandeau bleu écrasés en gris/noir
Le bloc « deux niveaux de libellés » (4.34) forçait `.foot-cell .l` en
`--ink-faint` et `.foot-cell .v` en `--ink` — gris foncé et noir sur
l'aplat bleu du tableau de bord (et jusque sur le vert de la cellule
validation). Le bandeau est exclu du recul d'étiquettes : il garde sa
hiérarchie d'encre propre (`--fill-ink-soft` / `--fill-ink`), lisible sur
le bleu comme sur le vert.

## [4.39.0] — 2026-09-25

Cadrage discuté avec Benjamin (temps de cycle vs coût machine) : la
mécanique existait (mesures par logement, indice base 100, coût machine)
mais dispersée dans Options et muette sur sa propre logique. Décisions :
déplacement hors calcul, somme **ou** max par scénario, plus aucun nom
figé dans le code. ⚠ Note : les entrées 4.31 → 4.38 manquent à ce
CHANGELOG (itérations UI sur dev, annonces in-app présentes) — à
compléter avant tout passage en production.

### Ajouté — le cycle par logement lisible et pilotable
- **Section Cycle dans le dépliant de chaque tuile logement** : temps de
  coupe mesuré, part du cycle (selon le mode), indice conditions vs base
  (Vc·f, estimation distincte de la mesure) et rappel explicite quand les
  mesures sont ignorées (« 1/2 logements renseignés »).
- **Cellule Temps de cycle du tableau de bord** : secondes et cadence
  toujours affichées (l'option `cycleSecActif` ne gate plus l'écran),
  mention de la source (mesures machine n/n ou indice), et
  **€ machine/pièce affiché dès que le taux horaire de la ligne existe** —
  affiché même quand l'option « Intégrer le temps machine » est inactive
  (mention « affiché, non pondéré »). Un scénario appartient à une ligne :
  le taux horaire de la ligne suffit, confirmé.
- **Les mesures comptent sans interrupteur** : `cycleSecondes` retient le
  total mesuré dès qu'il est complet (tous les logements), l'option
  « détail du cycle par logement » ne décide plus que de l'affichage de la
  colonne à l'impression. Le champ Temps de coupe est visible en fiche
  outil en permanence.
- **Sélecteur série/simultané par scénario** (dans la cellule) :
  `logementsParalleles` — en série le cycle est la somme des temps de
  coupe ; en simultané (finition OP40, les deux outils tournent ensemble)
  c'est le temps du plus long. Le statut sous la composition nomme le
  mode appliqué.

### Modifié — déplacement hors calcul, noms défigés
- `tempsDeplacement` quitte la saisie (fiche outil), le tableau
  d'impression et le total du cycle ; les valeurs déjà stockées restent
  dans les données, ignorées. La complétude exige désormais les temps de
  **coupe** de tous les logements, rien qu'eux.
- `logementCycle()` ne cherche plus un logement nommé « Piste » (héritage
  de la toute première saisie) : **le premier logement du scénario** ancre
  l'indice — l'ordre des fiches fait foi. Libellé « €/arête (bol + piste) »
  → « €/arête (tous logements) ». Impact possible : si dans des données
  existantes « Piste » n'était pas le premier logement, l'indice recalculé
  peut varier légèrement au rechargement.

## [4.38.0] — 2026-09-24

### Modifié — la tendance passe en zone de lecture repliable
Le graphique d'évolution au fil des pièces est replié par défaut : il ne
concurrence plus la saisie des essais et s'ouvre au clic. (Rappel 4.37 :
zone de détail regroupée.)

## [4.37.0] — 2026-09-24

### Ajouté — zone de détail regroupée
Détail du calcul, consommation annuelle et pièces détachées ne font plus
qu'un seul bloc repliable : l'écran montre la décision (zones 1 et 2) et
tient le calcul à un clic. (Rappel 4.36 : écran en trois zones nommées.)

## [4.36.0] — 2026-09-24

### Ajouté — écran structuré en trois zones nommées
**1 · Réponse** (base de comparaison et meilleur coût), **2 · Scénarios**,
**3 · Traçabilité du scénario ouvert** : on sait toujours où l'on est dans
l'écran. (Rappel 4.35 : repère de zone, deux niveaux de libellés, blocs
périphériques repliés.)

## [4.35.0] — 2026-09-24

### Ajouté — repère de zone avant la traçabilité
Un bandeau marque l'entrée dans la traçabilité du scénario ouvert (outils,
cycle, essais, rebut), au lieu d'enchaîner les blocs à la suite.
(Rappel 4.34 : deux niveaux de libellés.)

## [4.34.0] — 2026-09-24

### Modifié — deux niveaux de libellés
Les étiquettes (petites, grises) reculent, les valeurs et les chiffres
avancent : l'écran se lit par niveaux au lieu d'un aplat uniforme.
(Note : le bandeau bleu du tableau de bord a été exclu de ce recul en
4.40 — voir [4.40.0].)

## [4.33.0] — 2026-09-24

### Modifié — densité de l'écran : l'écran respire
Les blocs périphériques (consommation annuelle, pièces détachées) sont
repliés par défaut : l'essentiel reste visible, le détail s'ouvre au clic.
Espacements revus entre les grands blocs. Correction : les styles ajoutés
(polices embarquées + bandeau de base) étaient partis dans le gabarit de
rapport au lieu de la feuille de l'app. L'impression reste complète.

## [4.32.0] — 2026-09-24

### Ajouté — base de comparaison explicite + identité SPK by CeramTec
Le ★ (scénario en production) est dissocié du **choix de base** : un
bandeau nomme la base, un sélecteur par OP permet d'en changer sans
toucher au statut ; si la base est la plus chère, l'outil l'annonce et
nomme le meilleur coût. Identité SPK by CeramTec : bleu #1B5EA6, rouge
#E2001A en accent, rayon 3 px, polices embarquées, hiérarchie des titres.
Aucun changement de logique de calcul.

## [4.31.0] — 2026-09-24

### Ajouté — vue de synthèse comparative regroupée
Les critères sont rangés en trois blocs — Économique, Process, Qualité &
essais — au lieu d'une liste plate. Pour chaque critère, la meilleure
valeur passe en vert et la plus défavorable en rouge ; chaque scénario
compte les critères qu'il remporte. Un bloc « cascade du gain » explique
l'économie poste par poste (plaquettes, pièces détachées, temps machine,
rebut) face à la référence. Aucun changement de calcul ni de donnée.

## [4.30.0] — 2026-09-24

Session dédiée UI (audit densité + typographie du détail scénario, captures
des deux thèmes à l'appui). Cadrage acté avec Benjamin : fusion verdict +
bande de chiffres, contexte d'essai repliable, refonte de la ligne critères,
normalisation typographique. Travaillé sur la branche `dev`.

### Modifié — verdict et chiffres fondus en un seul tableau de bord
La bande verdict (titre + sous-titre + chips) et la bande de chiffres
disparaissent au profit d'**une seule bande** (`.scenario-foot`) : la zone
verdict (`.foot-verdict`, état coloré sur l'aplat : vert/rouge/ambre, neutre
pour la référence) ouvre la marche, suivie des cellules coût/pièce,
gain annuel, **durée de vie visée** (nouvelle cellule — elle quittait les
chips ; la valeur de la référence s'affiche à côté pour un scénario d'essai),
€/arête, cycle, validation (qui gagne le **% de prélèvements hors tolérance**,
lui aussi ex-chip). Chaque nombre n'apparaît plus qu'une fois au lieu de
trois-quatre. Le détail du coût annuel (v4.29) se déplie désormais **en bas
de bande** sur toute la largeur au lieu de couper la rangée de cellules.
`verdictHTML` est réécrite (plus de chips), `dureeVieScenario` extraite
(testée) ; le CSS `.verdict`/`.vchip` de la feuille principale est supprimé
(les gabarits de rapport gardent le leur).

### Ajouté — le contexte de l'essai se replie
But, observations, rédacteur, début/fin d'essai et programme CNC regroupés
dans un bloc `details.essai-ctx` : **ouvert tant que l'essai est vierge**
(mode création), **replié dès qu'un champ est rempli**, avec un aperçu du
but dans le bandeau. L'état ouvert/replié posé par l'utilisateur survit aux
re-rendus (`essaiCtxOuverts`, même mécanique que les fiches outil).
L'impression reste inchangée (lignes à plat).

### Modifié — ligne critères d'essais resserrée
Les boutons + Ra / + VE / + Autre critère ne s'empilent plus en colonne :
leur phrase d'explication passe en info-bulle. La note « valeur OP — l'éditer
la rend spécifique » devient « valeur OP » nowrap (phrase en info-bulle).
La spéc usine s'aligne à droite de la meta-ligne (`.spec-usine`).

### Corrigé — typographie des chiffres
- **Faux gras mono éliminé** : IBM Plex Mono n'embarque que 400/500/600, tous
  les `font-weight:700` mono (badges, `.tc-val`, `.os-numero`, pastilles
  outil, valeurs atelier…) passent à la vraie graisse 600.
- **`tabular-nums` complet** sur les héros qui en manquaient
  (`.foot-cell .v`, `input.cell-cycle`, `.kvf-item .v`, `.vb-v`).
- **Échelle de héros fermée** dans la bande : 38 / `.mid` 24 / `.small` 19 —
  les `font-size:26px/18px` inline disparaissent.
- **Unités `<small>` normalisées** : Public Sans 600 / 10,5 px partout
  (le pied de bande était en 500/12 px, le total compo en 11,5).
- **Impression** : les valeurs saisies du tableau (`td.num`) passent en mono
  tabulaire — mêmes polices qu'à l'écran, plus de mélange dans une ligne.

## [4.29.0] — 2026-09-24

Deux points de Benjamin : le piège « rattacher un scénario d'une ligne à un
projet d'une autre ligne » (ex. un scénario HESSAPP dans le projet « coût
EMAG 1 »), et le coût annuel GÉNÉRAL du pied de scénario qui mérite le même
détail dépliable que les tuiles de logement.

### Modifié — les étiquettes de projet traversent les lignes, mais plus en silence
Le modèle v4.1 reste entier : un projet est une playlist qui peut légitimement
couvrir plusieurs lignes. Mais désormais `lignesDuProjet(pj)` (testée) liste
les lignes couvertes : **l'info-bulle de chaque étiquette** dit « contient :
EMAG 1 », et un clic qui rattache un scénario depuis une ligne absente du
projet ouvre une **confirmation** (« y rattacher quand même ? ») — on avertit,
on ne bloque pas (philosophie v4.5).

### Ajouté — le coût annuel général se déplie
La tuile « Coût annuel / Gain annuel » du pied de scénario est cliquable ;
un bandeau de détail se déploie sous la rangée, avec le même point de vérité
que le chiffre de tête (`coutsDetail` sans ligne explicite) : **Coût annuel** —
outillage × production, détail logement par logement (prix ÷ arêtes ×
charnière de chacun), puis pièces détachées / temps machine / rebut si leurs
modules sont actifs, et le total. **Gain annuel** — référence × production,
scénario × production, le gain et les heures machine. État déplié mémorisé
(`coutAnnuelDetailOuvert`), bandeau masqué à l'impression si replié.

## [4.28.0] — 2026-09-23

Deux points de Matis/Benjamin : « l'affichage Bol/Piste persiste » (copie
écran OP40 HESSAPP — non reçue, remplacée par un balayage exhaustif du code),
et l'ajout du **détail du calcul de coût annuel** au clic sur la tuile.

### Corrigé — les quatre derniers affichages à noms figés
Balayage complet des usages de `logementNom`/`outilNumero` : il restait quatre
sites qui lisaient l'instantané figé de l'essai — la **barre de progression du
mode atelier** (elle utilise maintenant `logementProgress`, déjà résolu), le
**sélecteur de logement** des lignes de prélèvements, son équivalent à
l'impression, et la **fenêtre de comparaison d'essais** (plaquettes et
conditions ; elle affiche aussi désormais le statut « ⏹ Arrêté »). Tous
relisent le nom actuel via `nomLogementActuel`.

### Ajouté — le détail du calcul au clic sur la tuile
Choix : **déploiement** plutôt qu'infobulle (lisible au doigt, copiable,
découvrable). Un clic sur une tuile de la vue d'ensemble déplie les opérations
avec les vrais chiffres : prix plaquette, durée de vie visée (arêtes ×
charnière), coût pièce, production annuelle, plaquettes/an, coût annuel. Tuile
non calculable : la raison exacte. L'état déplié survit aux re-rendus
(`apDetailsOuverts`, même mécanique que les fiches outil) ; l'impression
n'emporte le détail que s'il est déplié.

### [4.27.1 / 4.27.2] — 2026-09-23 (retouches)
Kaki HESSAPP renforcé (#556b2f, opacité 13 %), filigrane réduit (tuile
240×150, police 54) pour plus de répétitions, puis suppression du filigrane
sur HESSAPP (ligne unique : la teinte suffit — flag `sansFiligrane` par
famille).

## [4.27.0] — 2026-09-23

Info structurante de Benjamin/Matis : le plan machine de Sept Fons, du fond de
l'atelier vers l'entrée — Weisser 1-4, HESSAPP (double OP droite/gauche, comme
EMAG 1), EMAG 1 (double OP), EMAG 2-3, PCI 1-2. Deux usages : le semis des
lignes manquantes dans l'arbre, et l'orientation visuelle par famille.

### Ajouté — référentiel des lignes de Sept Fons
Au premier lancement de cette version (`localStorage: spk_lignes_septfons_
semees`, une seule fois), les lignes du référentiel absentes de l'arbre sont
créées **vides** et l'ensemble est remis dans l'**ordre physique de
l'atelier** (`rangLigneSeptFons`, lignes inconnues après le référentiel).
Une ligne supprimée volontairement ensuite ne revient pas. HESSAPP est notée
double OP dans la fenêtre des nouveautés — ses OP se créeront avec ses
premiers essais.

### Ajouté — teinte de fond par famille de machines
Quand une ligne est affichée, le fond de page prend une teinte légère selon sa
famille (préfixe du nom : Weisser → rouge, HESSAP* → kaki, EMAG* → gris,
PCI* → bleu) avec le **code ligne en filigrane répété** (W1…W4, HESSAPP, E1-E3,
P1-P2). Implémentation : un seul `background-image` SVG data-URL posé sur le
body (rect teinté + texte en filigrane dans la tuile répétée) — rien ne flotte
au-dessus du contenu. L'encre du filigrane s'adapte au thème (sombre sur fond
clair, blanche sur fond sombre) ; ni teinte ni filigrane à l'impression.
Ligne hors référentiel : pas de teinte.

## [4.26.0] — 2026-09-23

Deux retours d'usage (Matis/Benjamin) : le bandeau bleu « Reprendre » affichait
un vieil essai (et les noms de logements d'époque, « Bol/Piste ») sur les
nouvelles créations ; et la popup de démarrage listait TOUT l'historique des
versions.

### Modifié — le bandeau « Reprendre » est contextualisé
`dernierEssaiEnCours` propose **d'abord un essai en cours du scénario
affiché** (`activeId`) — là où l'on travaille ; à défaut seulement, l'essai en
cours le plus récent de l'outil (comportement précédent). Recentrer la vue sur
un autre scénario recalcule le bandeau.

### Modifié — la fenêtre des nouveautés ne garde que 10 jours
`nouveautesHTML` filtre les entrées à la dizaine écoulée (dates
jj/mm/aaaa ; entrée illisible conservée par prudence ; jamais de liste vide —
retombe sur la dernière version). L'entrée du jour est toujours là.

## [4.25.0] — 2026-09-23

Question de Benjamin : « comment clôturer un essai arrêté avant la charnière
cause fail ? » — et le constat : le cas du fail **mesuré** était déjà couvert
(un prélèvement hors tolérance → « Non conforme » automatique), mais pas
l'arrêt **net** (insert cassé, brut éclaté, incident machine) : le statut étant
calculé, l'essai restait « en cours — X pièces à saisir » pour toujours et
remplissait le bandeau de reprise. Nouveau champ `cloture` sur l'essai
(`{motif, detail, date}`), absent = non clôturé — aucune migration.

### Ajouté — clôturer un essai (arrêt anticipé)
Bouton **⏹ Clôturer** sur la carte d'essai → panneau motif/précision/date
(casse, hors tolérance, brut, incident machine, autre). L'essai passe
**⏹ Arrêté — motif · détail** :
- **statut `arrete`** calculé en tête de la chaîne de décision de `essaiStats`
  (la décision de record passe avant tout) ;
- sort du **bandeau de reprise** (déjà : seul `pending` y entre) et du
  **protocole 5×** (`scenarioStats.arreteCount` — ni conforme ni non conforme) ;
- **résumé du scénario** : les essais arrêtés s'affichent à part
  (« N arrêtés avant charnière ») ;
- **rapport d'essai** : verdict « Arrêté — motif · détail », pastille grise ;
- **réouvrable** (suppression du champ, retour « en cours ») — les
  prélèvements, courbes et photos ne bougent jamais.

## [4.24.0] — 2026-09-23

Demande de Matis : faire apparaître dans le rapport d'essai les images de
l'onglet Photos (avec leurs légendes) — rapport de métrologie photographié,
usures de plaquettes, constats — pour que les destinataires aient les preuves
en même temps que les chiffres. Le rapport reste **un seul fichier HTML
autonome** : chaque photo est aplatie (rognage + annotations appliqués) en JPEG
embarqué en data URL, jamais un lien ni un dossier à joindre.

### Ajouté — les photos voyagent avec le rapport
- `photosPourRapport(essai)` : pour chaque photo, `photoObjectURL` résout le
  stockage (dossier local ou cloud + cache), l'image est décodée puis
  **aplatie** — `aplatirPhoto` applique le crop (fractions de l'original) et
  redessine les annotations via `drawAnnotShapes`, qui accepte désormais un
  crop explicite (paramètre optionnel, comportement de l'éditeur inchangé).
  Plafond 1200 px de large, JPEG 0,85 — une photo pèse ~150-400 ko dans le
  rapport.
- Section **« Photos — constats, métrologie, usures »** dans le rapport
  (après Observations, avant Marposs), grille de figures avec légendes. Une
  photo indisponible à la génération (dossier déconnecté, cloud hors ligne)
  devient une case qui nomme la raison — les autres partent quand même, et un
  message dédié s'affiche si AUCUNE n'a pu partir.
- `telechargerRapportEssai` devient asynchrone (téléchargements cloud
  éventuels) avec filet : échec → dialogue explicite.

## [4.23.0] — 2026-09-23

Signalement de Benjamin : le volume annuel « n'est pas rattaché à une ligne et
une référence » — en éditant la valeur sur une nouvelle ligne, il a vu
l'ancienne valeur d'EMAG remplacée. Audit complet de toutes les écritures
(`appliquerOptions`, création de ligne/référence/OP, import par identifiants,
fusion cloud par identifiants) : **aucune écriture croisée n'existe dans le
code** — la valeur a toujours été stockée sur la référence. Le vrai problème
est l'ambiguïté de saisie : rien n'indiquait à QUELLE référence le champ
s'appliquait, et la tuile de composition n'emmène nulle part. Correctif UX +
traçabilité.

### Modifié — le champ volume dit à qui il s'applique
- Options : sous le champ, **« S'applique à : EMAG 1 › DV 356X26 RPI »**, plus
  la trace de la dernière modification.
- La tuile « Production annuelle » de la composition devient **cliquable** :
  elle ouvre Options pré-remplie pour LA référence affichée (curseur, survol,
  mention ✎ modifier). Un seul geste, zéro ambiguïté.

### Ajouté — historique du volume sur la référence
`enregistrerVolumeAnnuel(ref, nv)` (testée) trace chaque changement réel
(valeur, auteur, date — 10 dernières entrées, réécrire la même valeur ne trace
pas, vider le champ se trace). La dernière entrée s'affiche sous le champ
Options : si un doute réapparaît, on voit immédiatement qui a écrit quoi,
quand.

## [4.22.0] — 2026-09-23

Deux demandes liées de Benjamin : les renommages d'outils/logements n'étaient
pas pris en compte dans le graphe des prélèvements (« le nom initial reste en
mémoire »), et un nouveau scénario devait pouvoir **copier les outils de la
production par sélection** plutôt que tout retaper.

### Corrigé — les noms affichés suivent le scénario
L'instantané d'un essai (`params.logements`) gelait les conditions de coupe
*et les noms*. `nomLogementActuel(sc, lp)` relit désormais les noms dans le
scénario au moment de l'affichage (via `logementId`), avec repli sur le nom
figé si le logement a été retiré (trace historique). Appliqué partout où le
nom s'affiche : **graphe des prélèvements** (`seriesTendance`), puces
d'essai, rapport de validation (`prelevementsDetailHTML`, tableaux du rapport
d'essai), export CSV, message de divergence des conditions, bandeau de
reprise, onglets du mode atelier. Les conditions elles-mêmes restent figées —
c'est leur rôle. Décision actée pour la comparaison : les outils copiés
conservent les noms de la production (mêmes positions physiques) et chaque
courbe reste titrée par son essai — pas d'ambiguïté.

### Ajouté — copier les outils de la production
Bouton « ⧉ Copier les outils de « … » » dans la composition d'un scénario non
référence (`copieDepuisPossible`), panneau à cases à cocher, et
`copierOutilsDeProduction` (testée) : copie profonde des outils sélectionnés
avec **nouveaux identifiants** outils/logements/pièces (aucune collision avec
les instantanés d'essai de la production), plan non copié (fichier du
scénario d'origine), essais existants du scénario cible inchangés (les
logements copiés ne s'y suivent pas automatiquement — « + suivre un
logement »).

## [4.21.0] — 2026-09-23

Le panneau Suggestions devient le **carnet de sujets chauds partagé** décidé
avec Benjamin (bugs et améliorations outil, essais à planifier, sujets
techniques abordés avec Matis, anticipation des arrêts de ligne). Nouveau
champ `declencheur` sur les items, types et statuts étendus — les items
existants migrent sans rien faire.

### Modifié — Suggestions enrichies
- Types : Bug · Amélioration · **Essai à planifier** · **Sujet technique**.
- Champ **déclencheur** (repéré par une barre ambre) : la condition qui rend le
  sujet saisable — « à lancer dès un arrêt de ligne EMAG 1 ».
- Statuts étendus pour suivre une opportunité : Nouveau → En cours →
  **Prêt à lancer** → **Lancé** → Clos (l'ancien « Traité » garde sa valeur
  `traite`, seul le libellé change).
- Texte d'en-tête aligné sur le nouveau rôle (pense-bête d'équipe, synchronisé).

## [4.20.0] — 2026-09-23

Le taux de rebut annuel entre dans le bilan économique. Décision actée avec
Benjamin : le taux ne vit pas seulement sur la référence — réduire le rebut est
un résultat d'essai possible, donc le champ existe **par scénario**. Nouveau
champ `tauxRebutAnnuel` sur le scénario, aucun changement du reste du JSON.

### Ajouté — taux de rebut annuel, saisie Matis qui fait foi
Champ « Taux de rebut annuel (%) » en tête du suivi rebut de chaque scénario.
`tauxRebutDe(sc)` devient l'unique point de vérité du taux : **la saisie
annuelle fait foi** quand elle est remplie ; sinon le taux calculé du journal
d'équipe (`scrapLog`) s'applique, comme avant. `coutRebutPiece` passe par ce
point de vérité — le coût pièce, le coût total et donc **tout l'affichage
« gain annuel » existant** (rapport, chips, synthèse, tuiles) intègrent
automatiquement le rebut saisi, sans nouveau rendu. Un indicateur sous le champ
dit quelle source est retenue et rappelle le prérequis (module « Coût de
rebut » actif + prix du disque dans Options).

## [4.19.0] — 2026-09-23

Deux demandes de terrain sur la vue d'ensemble : **où part l'argent** (coût
annuel par logement, coloré) et **remettre les outils dans l'ordre voulu** sans
les retaper. Aucun changement du JSON — l'ordre des outils était déjà l'ordre
du tableau `sc.outils`.

### Ajouté — coût annuel par logement, coloré par part
Chaque tuile de la vue d'ensemble affiche `coût pièce × production annuelle`
(production de la référence courante, déjà connue) sous le coût pièce, et le
total annuel outillage rejoint l'en-tête. La couleur compare la **part** du
logement à sa part théorique (1/n logements) : `couleurPartCout` interpole le
teinte 145° (vert, ratio ≤ 0,33) → 0° (rouge, ratio ≥ 2) — un logement 1/3
sous sa part théorique est mineur, un logement 2× au-dessus est majeur.
Sans production annuelle saisie, la ligne ne s'affiche pas (pas de faux —).
`libelleAnnuel` bascule en k€/an au-delà de 10 000 €.

### Ajouté — réordonner les outils par glissement de tuile
Poignée ⠿ sur le bandeau de chaque fiche outil (draggable), lâcher sur une
autre fiche réordonne le tableau : `deplacerOutil` (fonction pure, testée)
splice `sc.outils`. Un seul geste met d'accord fiches, tuiles d'aperçu et
pastilles numérotées, et l'ordre part dans la synchro. Un clic simple ouvre
toujours la fiche — le drag ne déclenche pas de click. Repères visuels :
fiche en cours de drag estompée, cible en pointillés bleus.

## [4.18.0] — 2026-09-23

L'outil devient installable (PWA) avec mise à jour automatique. Le HTML
reste LA application : le manifeste et le service worker sont trois fichiers
publiés à côté (`manifest.webmanifest`, `service-worker.js`, `icons/`), la
`.surgeignore` est ouverte pour eux uniquement. Aucun changement du JSON ni de
la synchro.

### Ajouté — installation en application
Le manifeste existait depuis longtemps… mais en **URL `data:`** — que Chrome
refuse pour l'installation. Il devient un vrai fichier (`manifest.webmanifest`,
mêmes métadonnées : nom, standalone, thème #1b5ea6), avec `start_url`,
`scope` et `id` ajoutés, et les deux icônes PNG extraites du manifeste data:
vers `icons/icon-192.png` / `icon-512.png` + une variante **maskable** (fond
noir plein bord, logo réduit dans le cercle de sûreté). Le service worker
s'enregistre sur https et localhost uniquement (file:// : pas de sens, catch
silencieux).

### Ajouté — mise à jour poussée, sans désinstallation
Stratégie du service worker : **réseau d'abord pour le HTML** (la version à
jour est servie dès que le réseau l'a vue — à l'ouverture suivante, sans
aucune manipulation, et le numéro de version n'est pas dupliqué dans le SW),
**cache d'abord pour le shell statique** (icônes, manifeste). Nouveau SW :
`skipWaiting` + `clients.claim`, purge des vieux caches à l'activation. Le
cache ne sert que de repli hors ligne. **Toute requête non-GET et tout domaine
étranger (Supabase : auth, synchro, photos) sont non interceptés** — le cloud
et l'offline-first existants restent strictement identiques. Le nom de cache
ne bouge que si le SW lui-même change.

## [4.17.0] — 2026-09-23

Deux irritants remontés par Benjamin et Matis à l'usage quotidien : la
reconnexion à chaque ouverture, et le premier clic sur l'upload de plan qui ne
fait rien. Aucun changement de données.

### Corrigé — la session cloud survit aux ouvertures hors réseau
`cloudRafraichirSession()` détruisait la session sur **tout** échec du
rafraîchissement — y compris `Failed to fetch` et l'`AbortError` du délai
d'attente. Ouvrir l'outil avant que le réseau soit monté (ou derrière le proxy
d'usine qui hang) suffisait à se faire déconnecter, alors que le refresh token
restait valable : il fallait se reconnecter **à chaque ouverture**. Désormais la
session n'est détruite que sur un refus formel du serveur (HTTP 400/401/403 —
jeton révoqué, refresh déjà consommé, mauvais identifiants). Hors ligne, la
pastille affiche « cloud injoignable — session conservée » et le rafraîchissement
retente au prochain contact (focus, 90 s, saisie), comme le reste de la synchro.

### Corrigé — le premier clic sur « Joindre le plan de l'outil »
Le `blur` d'un champ déclenche son `change`, qui reconstruit tout l'écran —
**pendant le mousedown** du clic suivant. Le nœud sous le pointeur étant
remplacé entre mousedown et mouseup, le click final partait sur l'ancêtre
commun au lieu du bouton : le sélecteur de fichier ne s'ouvrait qu'au deuxième
clic, dès qu'on venait de saisir un champ. Un mini-mécanisme global
(`renderApresClic`, capture `mousedown`/`mouseup` sur `document`) retarde le
render à la fin du clic en cours — et seulement dans ce cas : un `change` hors
clic (Tab, Entrée) reste immédiat comme avant. Routé sur les deux seuls `render`
déclenchés par un blur : `onInputChange` et le tri des prélèvements.

## [4.16.0] — 2026-09-23

Le dernier trou de la synchro : le JSON voyageait entre postes, pas les photos.
Côté Supabase, le bucket privé `photos` (préparé depuis la v4.8, policy
`photos_membres` ALL pour `authenticated` sur `bucket_id = 'photos'`) est branché.
Aucun changement du JSON existant : une photo cloud ajoute seulement
`stockage:"cloud"` et un chemin de bucket sur son objet — les photos de dossier
local ne bougent pas.

### Ajouté — les photos d'essai peuvent vivre dans le cloud
Trois modes d'ajout, par priorité : **dossier local** connecté (inchangé, zéro
réseau) ; sinon, **cloud privé** quand on est connecté (bouton « Ajouter des
photos (cloud) ») — la photo est redimensionnée côté client (1600 px JPEG) puis
envoyée dans le bucket, et le suivi ne porte que sa référence légère
(`essaiId/horodatage.jpg`), qui voyage donc avec l'export, l'import ET la synchro ;
sinon, l'invitation à se brancher reste affichée. L'autre poste télécharge la
photo à la demande (auth par session, jamais d'URL signée publique) pour la
miniature, l'agrandissement et l'annotation — et la met en **cache IndexedDB**
(`spk_photos_cloud`) : une photo déjà vue se réaffiche hors ligne. Une photo
jamais téléchargée s'affiche estompée avec la raison exacte en info-bulle. La
suppression retire le fichier du bucket (best effort) et le cache local. Le
dossier local reste prioritaire quand il est connecté ; les deux modes coexistent
photo par photo (`stockage:"dossier"` / `"cloud"`).

### Sous le capot
- `photoObjectURL(p)` factorise la lecture quel que soit le mode ; elle existe en
  stub dans le script principal (dossier seul) et est RÉDÉFINIE par le bloc cloud
  (téléchargement + cache) — parce que le premier rendu de l'écran photos arrive
  avant le chargement du module cloud. Dans la foulée, `cloudSession` est déplacée
  dans les globales du script principal : la zone d'ajout la lit au premier rendu,
  et une globale lue trop tard dans l'orbite de `loadAll()` est le piège TDZ
  documenté depuis la v4.9.
- Endpoints storage en REST direct (`/storage/v1/object/photos/…`, Bearer session,
  rafraîchie par `cloudRafraichirSession`) — toujours sans SDK. Cache « 400
  Duplicate » traité comme succès de ré-envoi.
- Les rapports générés n'embarquent pas les photos (inchangé) : aucun impact.

### Tests
148/148 au vert. Vérifié en session au navigateur : zone d'ajout dans ses trois
états (dossier / cloud / invitation), vignette cloud indisponible → estompée avec
l'info-bulle exacte contre le vrai endpoint Supabase (échec d'auth simulé),
suppression cloud sans exception, cache IndexedDB (écriture, lecture, effacement),
migration de policies vérifiée en base, aucune erreur console. L'upload réel avec
compte authentifié reste à éprouver sur le poste de Matis au premier usage — le
chemin POST est symétrique du GET testé.

## [4.15.0] — 2026-09-23

Analyse : les deux vues qui manquaient pour lire un essai dans son contexte — face à
un autre essai, et face à sa propre tolérance. Aucun changement de format de données.

### Ajouté — comparer deux essais
Le bouton **Comparer…** sur chaque essai ouvre un panneau : deux menus (A vs B,
groupés par scénario), les conditions côte à côte (scénario, date/équipe,
opérateur, maturité des bruts, **plaquettes figées à l'essai**, Vc/f/charnière,
nombre de prélèvements, % hors tolérance, statut) et les **courbes superposées**
par grandeur — battement puis chaque critère supplémentaire retrouvé par libellé —
chacune avec sa ligne de tolérance (« tol. A » / « tol. B », fusionnées si
identiques). Essai A en bleu plein, essai B en ambre tireté ; les séries reprennent
exactement la lecture de la Tendance (max Droite/Gauche sur EMAG 1, points de
mesure, axes par critère). Deux essais du même scénario affichent d'emblée le sens
de la lecture : la **répétabilité** — le fond du protocole 5× ; deux scénarios
différents : la comparaison de dérive. B est pré-rempli avec le premier autre essai
mesuré, de préférence du même scénario.

### Ajouté — les tendances en % de tolérance consommée
Chaque graphique de Tendance porte un bouton **« Voir en % de tol. »** : la mesure
est exprimée en pourcentage de la tolérance consommée (100 % = la limite, 0 % = la
borne mini si le critère a une plage min–max, sinon zéro), avec la ligne de
tolérance tracée à 100 % et un axe calé sur des graduations rondes. Utile pour lire
d'un coup d'œil un critère dont on ne connaît pas les valeurs par cœur, et pour
comparer des critères de nature différente sans mélanger leurs échelles physiques.
Option d'affichage seulement — jamais le défaut : un pourcentage reste une
normalisation, pas une mesure. Le bouton redevient « Voir les valeurs ». Nouveau
helper pur `pourcentageTolerance()` (4 tests).

### Tests
148/148 au vert (4 nouveaux). Vérifié en session au navigateur : panneau de
comparaison (tableau complet à deux colonnes, sélection A/B par optgroup, courbes
superposées avec légendes A/B, tolérances fusionnées quand identiques), cas
répétabilité (deux essais du même scénario, sous-titre dédié), bascule % dans les
deux sens (axe « % de la tolérance consommée », ligne « tolérance (100 %) »,
graduations 0/30/60/90/120, retour aux valeurs), aucune erreur console.

## [4.14.0] — 2026-09-23

Ergonomie du quotidien : les trois gestes qui revenaient chaque jour (reprendre la
saisie, retrouver un essai, savoir où on en est du protocole) deviennent des
raccourcis. Aucun changement de format de données.

### Ajouté — la ligne de reprise : le mode atelier à un clic
Le geste n°1 de la journée, c'est de continuer l'essai commencé avant. Il fallait
rouvrir le bon scénario, déplier le bon essai, trouver le bouton Mode atelier —
trois ou quatre gestes avant de pouvoir taper une mesure, debout devant la machine.
Un bandeau sous la navigation propose maintenant directement le dernier essai
**en cours** touché (`modifieLe` le plus récent, tous scénarios et OP confondus) :
titre, date, scénario, dernier prélèvement saisi, et ce qui manque. Boutons :
**Mode atelier** (le chemin court), **Ouvrir** (bascule d'arbre, déplie la tuile et
fait défiler jusqu'à elle — via le nouveau `allerVers()`, qui saute aussi le filtre
de projet s'il cachait le scénario visé), et **✕** (masque la proposition pour cet
essai ; elle revient seule dès qu'un essai plus récent devient le candidat). Un
essai conforme ou non conforme est une campagne close : il n'est jamais reproposé.
Si l'essai proposé est déjà ouvert à l'écran, le bandeau s'efface de lui-même.

### Ajouté — recherche partout (Ctrl+K)
L'arbre a grandi : lignes, références, OP, scénarios, dizaines d'essais, projets.
Une palette de recherche (Ctrl+K, ou bouton **Rechercher** du menu •••) indexe tout
cela : casse et accents ignorés (« reference disque » trouve « Référence disque »),
navigation ↑↓ puis Entrée, ou clic. Entrer sur un résultat d'essai positionne
l'arbre, déplie la tuile et y amène l'écran. L'index est reconstruit à chaque
ouverture — négligeable à cette échelle.

### Ajouté — le protocole 5× affiché là où on en est
La règle actée au site (un essai concluant répété 5× ; validé 5× + viabilité
économique → production) vivait en convention orale. Elle est maintenant portée par
l'outil : sous la cellule « Validation scénario » (« Protocole site : essai
concluant répété 5× + viabilité éco », avec info-bulle), en info-bulle sur le badge
« N/5 essais conformes » des tuiles, et dans le rapport de validation (« Critère de
passage en série : 5 essais conformes — protocole du site… Acquis à ce jour : N »).
Un scénario avec un seuil différent reste explicite (« seuil propre à ce scénario »).

### Ajouté — le mode atelier dit quand décider
La barre de progression montrait la distance parcourue, rien ne disait QUAND
trancher. À la charnière visée (la prochaine pièce l'atteint), un bandeau ambre
propose de resserrer le pas de mesure ou de décider : prolonger / arrêter. Au-delà,
il passe au vert : la durée de vie dépasse l'objectif — à exploiter tant que la
cote tient. La charnière visée reste celle de l'instantané de l'essai (figée à sa
création, comme les conditions de coupe).

### Tests
144/144 au vert. Vérifié en session au navigateur : bandeau de reprise (apparition
sur essai en cours, texte exact, masquage ✕, retour après render, disparition si
l'essai est déjà ouvert), Mode atelier depuis le bandeau (bon essai, bon logement),
bannière charnière dans ses trois états (ambre à la visée, vert au-delà, absente
loin), Ouvrir (bascule de scénario + tuile dépliée + carte dans le DOM), palette
Ctrl+K (ouverture, recherche par titre d'essai, Entrée = navigation + tuile
dépliée + panneau fermé, recherche insensible aux accents, état vide), protocole
affiché sous la validation et en info-bulle de tuile, aucune erreur console.

## [4.13.0] — 2026-09-23

Première tranche de la refonte UX cadrée dans `CAHIER_DES_CHARGES_UX_REFONTE.md`
(8 septembre 2026) : les étapes 1, 2 et les passes 3.4/3.6 du plan. Aucun changement
de format de données, aucune logique de calcul touchée.

### Modifié — un fil d'Ariane à la place des trois rangées de pastilles (CDC §3.1)
Ligne, Référence et OP s'affichaient en trois rangées de pastilles visuellement
identiques : trois strates à traverser avant le contenu, sans rien qui dise la
hiérarchie. Un seul fil maintenant — « EMAG 1 › Référence › OP10 » — où le niveau
courant se lit au poids du texte. Chaque maillon est cliquable et ouvre son propre
sélecteur ; les créations (« + Nouvelle ligne… », etc.), renommages et suppressions
vivent DANS ce sélecteur, avec les mêmes dialogues et les mêmes confirmations qu'avant.
L'icône ⚙ (coût horaire, observations, maintenance de la ligne) reste visible à côté
du premier maillon — leçon v4.2 : une action invisible n'est pas une action. En mode
consultation, le sélecteur ne propose plus que la navigation. `renderLignes`,
`renderReferences` et `renderOps` sont remplacées par `renderFilAriane()` ; un seul
écouteur délégué au document pilote le tout et survit aux re-rendus.

### Modifié — le menu ••• se lit en groupes nommés (CDC §3.2)
Les quatorze actions du menu étaient une liste plate où Réinitialiser voisinait le
Tableau de bord. Le menu est désormais groupé par nature — **Consulter** (Vue de
synthèse, Tableau de bord, Export CSV), **Documenter** (Rapport de validation,
Générer le PDF, Nouveautés), **Gérer** (Options, Démarrer un suivi, Suggestions,
Dossier local, Historique, nom d'auteur, révision) — et la zone destructrice
(Réinitialiser / Restaurer) reste séparée par un filet, en dernier. Le paragraphe
d'explication qui occupait la tête du menu est supprimé (CDC §3.5 : l'aide se
consulte via ⓘ, elle ne s'impose pas à chaque ouverture). Aucune action supprimée,
aucun id de bouton changé.

### Modifié — badges de même forme partout (CDC §3.4)
`.statut-pill`, `.status-badge` et `.tag-pill` (étiquettes de projet) partageaient
trois tailles de police, deux paddings et un traitement de casse différents. Ils ont
désormais la même géométrie (mono 10,5 px, padding 3×10, rayon plein) — seule la
couleur change selon le sens. Les statuts ne passent plus en majuscules forcées.

### Corrigé — le titre de l'en-tête déborde du cadre noir (CDC §3.6)
Un nom de référence long sortait du bandeau d'en-tête sans troncature propre. Le
titre tronque maintenant avec une ellipse et porte l'info-bulle native avec le texte
complet (`updateHeader` pose `title`). `text-wrap:balance` cédé la place au
comportement de troncature.

### Tests
144/144 au vert. Vérifié en session au navigateur : fil rendu sur une ligne, menus
des trois maillons (contenu selon niveau, maillon courant marqué ●), navigation
réelle par le menu (re-render complet), fermeture au clic extérieur et par Échap,
menu groupé dans l'ordre avec filet avant la zone rouge, mode consultation limité
à la navigation, aucune erreur console.

## [4.12.0] — 2026-09-22

### Ajouté — extractions Marposs multiples par essai (suggestion de Matis)
Un essai mené sur plusieurs jours (ex. 50 pièces le jour 1, 100 le jour 2) peut
maintenant coller **une extraction Marposs par journée**, dans un seul essai :
le bouton « + Ajouter une extraction » crée la journée suivante, avec son jour,
ses heures début/fin, son collage, ses moyennes journée/essai et **son propre
graphe** (plage horaire surlignée). Chaque extraction se supprime indépendamment.
La case « inclure dans le rapport » devient un drapeau de l'essai : le rapport
présente une sous-section par journée. Les données existantes migrent
automatiquement (l'ancien marposs unique devient la première extraction) —
aucun changement de format, rien à refaire.

## [4.11.2] — 2026-09-22

### Ajouté — le graphe de Tendance peut partir dans les rapports d'essai
Une case « Inclure le graphe de Tendance dans les rapports d'essai » dans le
bloc Essais du scénario (désactivée par défaut) : quand elle est cochée, chaque
rapport d'essai généré embarque les graphiques de tendance des critères suivis
(battement, Ra Inter/Exter, VE...) avec leurs lignes de tolérance — rendus avec
la palette du rapport, qui reste un fichier 100 % autonome.

## [4.11.1] — 2026-09-22

### Modifié — la Tendance trace tout critère évalué
Le graphique de tendance ne se limitait au battement : un essai jugé sur le Ra
se retrouvait sans courbe. Désormais chaque critère suivi a son propre graphe
« Tendance — {critère} en fonction du n° de pièce », avec sa ligne de tolérance
et sa borne mini si activée. Quand un critère porte plusieurs mesures (Ra
Inter / Ra Exter), chaque axe a sa courbe de couleur distincte — les évolutions
se comparent d'un coup d'œil. Le battement garde son graphe quand il est actif ;
les échelles ne se mélangent jamais entre critères.

## [4.11.0] — 2026-09-22

### Ajouté — on ne suit que ce qu'on veut suivre (sélection par essai)
Jusqu'ici, créer un essai snappshotait TOUS les logements du scénario :
progressions, colonnes et rapports s'imposaient même pour les outils qui ont
déjà atteint leur charnière et qui n'importent plus. Désormais chaque puce
« Conditions de l'essai » porte une croix : **✕ = ne plus suivre ce logement
dans cet essai**. Le logement reste dans le scénario (et re-suivable à tout
moment via « + suivre un logement »), son instantané est conservé (re-cocher
restitue les conditions d'origine), et ses prélèvements éventuels restent dans
le tableau — ils ne comptent simplement plus dans sa progression. Le tableau,
l'atelier, le graphique de tendance, le CSV et les rapports ne montrent plus
que les logements suivis. Aucun changement de format : la marque d'exclusion
s'ajoute aux instantanés existants, les essais anciens restent « tout suivi ».

## [4.10.1] — 2026-09-22

### Modifié — plus de logements pré-nommés à la création d'un scénario
Créer un scénario sur une ligne EMAG 1 pré-créeait automatiquement deux
logements nommés « Bol » et « Piste » : le bandeau récapitulatif de l'outil
les affichait donc même sur des montages qui n'en ont pas, et l'utilisateur
croyait à un bug d'affichage. Désormais le scénario arrive avec un outil vide —
l'opérateur crée et nomme ses logements lui-même (le bouton « + Logement »
propose « Logement 1 », « Logement 2 »… neutres, à renommer). Les données
existantes ne bougent pas : seules les futures créations sont concernées.

## [4.10.0] — 2026-09-22

Le travail à deux passe en fusion automatique. Aucun changement de format.

### Modifié — les conflits de synchro fusionnent au lieu de s'arbitrer à la main
Avant : « le cloud et ce poste ont changé — prendre le cloud ou déposer ma
version ? » (choix binaire, tout l'un ou tout l'autre). Désormais : **fusion
automatique essai par essai**, avec les règles déjà éprouvées par l'import
« Fusionner » — un essai présent seulement chez l'un est ajouté ; un même essai
modifié des deux côtés voit la version la plus récente gagner ; les réglages du
scénario (tolérances, critères, outils, conditions de coupe) restent à la version
locale. Le rapport de fusion détaille le résultat et liste les rares conflits
vrais (modifiés à la même seconde) à vérifier. La version du cloud remplacée
part à l'archive (20 versions), le résultat fusionné repart au cloud au cycle
suivant — les deux postes convergent sans geste.

### Ajouté — le journal de synchro, annoncé à l'ouverture
Chaque fusion/dépôt embarque une note dans le suivi (« fusion après le dépôt de
Matis : 3 essais ajoutés, 1 mis à jour, 0 conflit »). À l'ouverture, si l'autre
poste a déposé depuis votre dernière visite, l'outil le dit avant tout : qui,
quand, et le détail. Vos données sont déjà à jour quand le message s'affiche.

### Ajouté — traçabilité « modifié par »
Chaque essai porte désormais, à côté de son horodatage de modification, le nom
(ou le compte) de qui l'a touché — c'est ce qui alimente les messages et rend
l'arbitrage des fusions lisible.

## [4.9.1] — 2026-09-22

### Ajouté — heure de début d'essai
L'essai connaissait sa fin (date + heure) mais pas son début. Le champ « Début
essai » complète « Fin d'essai » dans l'en-tête, apparaît dans le rapport d'essai
(« 22/09/2026 · 08:00 → 09:30 ») et dans l'export CSV (colonnes « Heure debut » /
« Heure fin »). Le choix Matin / Après-midi / Nuit n'est pas touché : c'est le
champ Équipe (poste), utilisé par la dispersion entre équipes.

Bonus : la saisie de ces heures pré-remplit la fenêtre horaire du suivi Marposs
si elle est encore vide — la fenêtre reste modifiable séparément (la machine
contrôle toute la journée, l'essai une plage). Une seule saisie en pratique.

## [4.9.0] — 2026-09-22

Les critères de validation d'essai, refondus autour du retour terrain (Matis) :
chacun ses côtés, ses bornes, son activation — et les specs usine verrouillées.
Aucun changement de format : les nouveaux champs s'ajoutent aux objets existants
et un ancien fichier reste lisible (et lisible PAR un ancien fichier).

### Modifié — critères d'essai (bloc « Essais » de chaque scénario)
- **Le battement se décoche.** Un essai peut ne porter que sur l'état de surface.
- **Côtés Droite/Gauche sélectionnables par scénario** (les deux, droite seul,
  gauche seul) — un test mené sur un seul côté n'est plus jugé sur l'autre.
- **Critères supplémentaires en liste** : Ra, VE, ou tout critère libre nommé par
  l'opérateur. Chacun : borne maxi, **mini optionnelle** (plage min–max), et axes
  **Inter/Exter** (pistes) ou **Droite/Gauche** (broches) — une colonne de saisie
  par critère × axe, dans le tableau, le mode atelier, le CSV et les deux rapports.
  L'ancien « 2ᵉ critère » migre automatiquement vers cette liste au chargement.
- **La tolérance s'édite dans le bloc Essais**, toujours visible — l'éditer la rend
  spécifique au scénario (fini la case à cocher préalable) ; la valeur OP reste
  affichée comme repère.

### Ajouté — specs usine verrouillées (Options)
Battement ≤ 0,04 et VE ≤ 0,01 mesurés Marposs sur disque fini (après OP40,
finition) : référence pour toute l'usine, affichée sous les critères d'essai et
dans les rapports. Portée « Tous », voyage dans le suivi (cloud compris). Les
modifier exige une double validation : confirmation explicite, champs déverrouillés,
réenregistrement au reverrouillage — le panneau reverrouille à chaque ouverture.

### Ajouté — le graphe Marposs peut partir dans le rapport d'essai
Le suivi Marposs d'un essai (fenêtre horaire début–fin, relevés du jour collés,
graphe avec plage de l'essai surlignée) existait déjà dans l'outil ; une case
« Inclure ce graphe dans le rapport de l'essai » (désactivée par défaut pour ne
pas surcharger) ajoute au rapport généré la courbe du jour, la bande horaire de
l'essai, les moyennes journée/essai et la ligne de tolérance.

### Corrigé — l'ouverture des pièces jointes intégrées
Les PDF intégrés au suivi (plans, fiches outil) ne s'ouvraient plus :
`window.open()` sur une URL `data:` est bloqué par les navigateurs modernes.
Les documents passent maintenant par un fichier temporaire ; les images par
l'agrandissement plein écran.

### Sous le capot — un piège désamorcé
`loadAll()` est protégé par un `try/catch` silencieux : une variable déclarée
après son appel (TDZ) faisait repliquer tout le chargement sur les données
d'exemple sans aucun message. Les nouvelles globales se déclarent désormais
avant l'appel, avec un commentaire qui explique le piège.

## [4.8.0] — 2026-09-22

La synchro multi-postes via Supabase : la fin de l'échange manuel de JSON entre
Benjamin et Matis. Format de données inchangé — le cloud porte exactement le
même JSON que l'export (format 8), les allers-retours avec un poste hors cloud
restent donc possibles dans les deux sens.

### Ajouté — Options → Cloud, et une pastille ☁ en pied de page
Connexion par email + mot de passe (comptes créées côté Supabase). Une fois
connecté, le poste synchronise : tirage au chargement, au retour sur l'onglet
et toutes les 90 s ; dépôt automatique 4 s après chaque sauvegarde. Client
écrit à la main en `fetch()` (auth + REST) : pas de SDK, le fichier unique et
l'usage hors ligne restent la règle — sans réseau, l'outil marche comme avant
et la pastille dit « hors ligne », la synchro repart au retour du réseau.

### Le premier contact ne mélange jamais rien
Un cloud vide ne reçoit rien sans geste volontaire (bouton « Déposer ce
suivi ») — le jeu d'exemple d'un poste ne peut pas partir au cloud par
accident. Un cloud déjà rempli face à un poste qui a des données : l'outil
affiche le CV des deux versions (essais, date, auteur, marqueur [Exemple]) et
demande qui fait autorité, avec export de secours téléchargé avant tout
remplacement. Un conflit en cours de route (l'autre a déposé pendant que ce
poste saisissait) suit le même rituel. Aucune fusion automatique au premier
contact : la fusion essai par essai reste l'affaire de l'import manuel.

### Sous le capot
- Table `etat` (une ligne, `modifie_le` tenu par un trigger Postgres — le
  tampon horaire d'arbitrage n'est jamais calculé côté client) + table
  `etat_historique` plafonnée à 20 versions par trigger (filet de sécurité,
  le plan Free n'ayant pas de backups). RLS `authenticated` + GRANT (leçons
  Fellow), bucket privé `photos` préparé pour une étape suivante.
- Le tirage réutilise la machine d'import (« remplacer tout », avec son
  ↺ Restaurer) via un nouveau `preparerImportDepuis()` partagé par l'import
  fichier et le cloud — mêmes migrations de format garanti des deux côtés.
- Un hook dans `saveData()` marque le poste « sale » ; neutralisé pendant
  l'application d'un tirage pour qu'un pull ne se re-pousse pas en boucle.

## [4.7.1] — 2026-09-22

Deux corrections de la couche de fenêtres modales introduites en v4.6, dont une
rendait invisibles toutes les confirmations ouvertes depuis un panneau. Aucun
changement de format de données.

### Corrigé — les confirmations invisibles derrière les panneaux
Le dialogue de confirmation partageait le `z-index` des autres panneaux et était
déclaré avant eux dans le DOM : ouvert par-dessus le panneau projet, dashboard ou
import, il s'affichait en réalité **derrière**. Symptôme vu sur le terrain :
« Supprimer ce projet » semble ne rien faire (le dialogue est là, mais caché, et
le clavier est piégé dedans). Toutes les confirmations du même type étaient
touchées (suppression de responsable, fermeture de l'éditeur d'annotation…).
Le dialogue passe désormais au-dessus de tout (`z-index:120`).

### Corrigé — le panneau de création de projet restait ouvert
`fermerPanneaux()` fermait une liste de panneaux codée en dur, dans laquelle
`projetCreatePanel` (ajouté en v4.5) avait été oublié : après « Créer le
projet », le panneau de création restait empilé sous celui d'info, et un second
clic sur « Créer le projet » créait un doublon. La fermeture est généralisée à
tous les `.panel` — un futur panneau sera couvert d'office.

## [4.7.0] — 2026-09-09

Réorganisation du panneau Options, dont l'intégration du coût machine dispersait ses
réglages entre Options et l'icône ⚙ de l'onglet de ligne, sans dire les portées.
Aucun changement de format de données.

### Modifié — Options découpé par nature, portées affichées
Le panneau mélangeait quatre natures de réglages (mesure, économie, affichage, équipe)
sans séparation, et la note du module machine renvoyait ailleurs (« renseignez le coût
horaire via l'icône ⚙ de l'onglet de ligne ») — un écran qui t'envoie ailleurs pour
finir une configuration commencée chez lui est un écran mal fichu.

- Trois sections titrées : **Mesure & essais** (tolérance, marge charnière, cycle
  détaillé + fiche outil, Fr/Fa), **Coûts** (rebut, cycle en secondes, temps machine,
  pièces détachées, volume annuel), **Équipe** (responsables).
- Badge de portée sur chaque réglage : `OP`, `Référence`, `Ligne`, `Tous`. La ligne de
  contexte en tête de panneau nomme l'OP/référence/ligne ouverts et explique les badges.
- Ancien intitulé « Modules de calcul » supprimé (il ne disait rien des portées).

### Ajouté — le coût horaire de la ligne se saisit dans Options
Nouveau champ `optCoutHoraire` dans la section Coûts, affiché quand le module temps
machine est coché. Il écrit dans `ligne.coutHoraire` — exactement la même donnée que
l'icône ⚙ de l'onglet de ligne, qui reste fonctionnelle : même champ, deux portes
d'entrée. Plus aucun renvoi croisé pour finir une configuration.

### Ajouté — état calculé du coût machine, à la place de la note statique
La note des « quatre choses nécessaires ensemble » était fausse sur un point : la case
« Afficher le temps de cycle en secondes » est une commodité d'affichage, pas une
condition du calcul (`cycleSecondes` ne la consulte pas ; seuls `coutMachineActif`,
`cycleRefSec` et `coutHoraire` comptent). Un texte statique dérive toujours du code —
le statut est désormais calculé par `etatCoutMachine(cfg, ligne)` :

- module coché et tout renseigné : statut vert « Coût machine actif — X €/h × temps de
  cycle. Les écarts de cycle pèsent maintenant dans le coût pièce et le gain annuel. » ;
- sinon : statut ambre listant exactement ce qui manque (temps de cycle de référence
  et/ou coût horaire) et la conséquence (« aucun écart de cycle ne pèse dans le gain
  annuel »).
- `runTests()` : 4 nouveaux tests sur `etatCoutMachine` (complet, coût horaire cité,
  cycle de référence cité, module éteint).

### Nettoyé
- `optCoutHoraireRappel` (rappel texte du coût horaire) supprimé, remplacé par le
  statut calculé et le champ en place.
- La section « Comment ça marche » renvoie désormais vers la section Coûts d'Options
  pour le coût horaire, en gardant la mention de l'icône ⚙.

## [4.6.0] — 2026-09-09

Trois chantiers issus de la revue UX externe (pertinence/architecture/UX) : la fin des
fenêtres système, l'encodage de la convention de démarrage, et une passe accessibilité
clavier. Aucun changement de format de données.

### Ajouté — dialogues in-app : les 27 `alert()`, 20 `confirm()` et 4 `prompt()` natifs remplacés
Derniers vestiges de fenêtres système grises : cassaient l'identité visuelle (et le mode
nuit), et ne supportaient aucune mise en forme — les messages les plus importants (panne de
stockage, garde-fou double comptage) étaient des murs de texte brut.

- Nouveau panneau `#dialogPanel` (même famille visuelle que les autres panneaux), piloté par
  trois helpers : `dialogueAlerte()` (alerte), `dialogueConfirmer()` (confirm, promesse de
  booléen), `dialogueDemander()` (prompt, promesse de texte ou null).
- Sémantique native conservée : Échap et clic hors panneau = Annuler (déjà câblés sur
  `fermerPanneaux`), Entrée dans le champ = valider, défaut de focus sur le geste
  réversible (« Annuler »).
- Nouveau style `danger` (bouton rouge) pour les suppressions et la réinitialisation —
  la validation par saisie exacte de « REINITIALISER » est conservée.
- `promouvoirEnProduction()` scindée en `questionsPromotion()` (les questions, testables
  hors DOM) + `appliquerPromotion()` (l'effet, synchrone) + le chemin interactif (promesse).
  Le chemin accepte un injecteur de réponse pour les tests ; les garde-fous v4.5
  (double comptage, annonce du remplacement) passent par les mêmes dialogues, avec
  « Passer en série quand même » comme libellé explicite sur le premier.
- Les appelants asynchrones sauvegardent après résolution de la promesse (statut-select,
  pastille ★), pour ne jamais persister un état muté après coup.
- `runTests()` : 5 nouveaux tests (échappement `dlgTexte`, valeurs absentes, contenu des
  questions de promotion, application synchrone, refus sans mutation) — 140/140.

### Ajouté — parcours de démarrage : la convention v4.4 devient un guide
« Poser le scénario en production d'abord, créer les projets ensuite » n'était qu'une
convention à transmettre oralement ; elle est maintenant dans l'outil.

- Menu **••• → Démarrer un suivi** : panneau checklist à trois étapes (ligne → scénario ★
  sur l'OP → premier projet), qui se coche tout seul selon l'état réel du suivi
  (`etatParcours()`), avec le « pourquoi » de chaque étape.
- Bandeau bleu sur un OP vierge (ni scénario en production, ni projet) : rappel court,
  « Voir le parcours » ouvre le panneau, « Masquer » le retire définitivement sur ce poste
  (`spk_parcours_masque`). Il disparaît seul dès qu'une étape 2 ou 3 est franchie.
- Les projets restent facultatifs : le panneau le dit explicitement.

### Ajouté — accessibilité clavier des panneaux
- `ouvrirPanneau()` pose `role="dialog"` + `aria-modal="true"`, entre le focus dans le
  premier champ du panneau (sinon le panneau lui-même) et retient l'élément déclencheur ;
  `fermerPanneaux()`/`fermerDialogue()` restaurent le focus d'origine.
- La touche Tab reste piégée dans le panneau du dessus (pile de panneaux) : plus de focus
  perdu derrière le voile. Échap et le clic hors panneau gardent leur comportement.
- Les icônes du menu ••• portaient déjà des libellés visibles ; le statut de sauvegarde
  avait déjà son `role="status"`.

### Corrigé — le dernier point de la tendance collait au bord droit
`chartHTML()` et `multiChartHTML()` bornaient l'axe X au max des données (ou de la
charnière) : le point le plus avancé tombait exactement sur le cadre, à moitié coupé.
Une marge de 8 % sépare désormais le dernier point du bord.

## [4.5.0] — 2026-09-09

Deux garde-fous ergonomiques issus de l'audit externe (revue Hermes) et de sa relecture,
plus deux ajustements de confort. Aucun changement de format de données.

### Ajouté — garde-fous contre le double comptage inter-projets (le concept de la v4.1
non poussée, réécrit pour le modèle v4.4 où le projet est une étiquette, pas un propriétaire)
Dans le modèle actuel, le piège se joue au niveau du **scénario** : deux projets peuvent
étiqueter chacun un scénario différent, du même nom, « en série », sur la même ligne — deux
descriptions du même changement physique, et le tableau de bord additionne leurs gains sans
le savoir.

- `scenariosSerieHomonymes()` : détecte les groupes (nom de scénario + nom de ligne,
  insensibles à la casse et aux espaces de bord) où des scénarios « en série » distincts
  sont étiquetés dans plusieurs projets. Le **même** scénario étiqueté dans deux projets
  n'est PAS un homonyme (c'est un seul objet, compté une seule fois par construction).
- `avertissementSerieHomonymes(sc)` : appelée par `promouvoirEnProduction()` avant le
  passage en série — cite les projets où un homonyme est déjà en série sur la même ligne.
  Confirmation demandée, refus possible (rien n'est modifié), jamais bloquant.
- Tableau de bord, vue tous projets (≥ 2 projets, sans filtre) : bandeau ambre
  `.db-alerte-homonymes` listant les homonymes et rappelant la règle.
- `runTests()` : 5 nouveaux tests (cas sains non signalés, casse/espaces détectés,
  chemins cités).

### Ajouté — pastille permanente du poids du suivi
Le quota ne se voyait qu'au moment de l'alerte (souvent trop tard pour agir sereinement).
Une pastille en pied de page affiche en continu le poids du suivi sur ~5 Mo : neutre sous
60 %, ambre de 60 à 85 %, rouge au-delà. Le clic donne le détail (même contenu que
l'alerte) et les conseils pour alléger. Rendue à l'ouverture et à chaque sauvegarde.

### Modifié — la création de projet passe par un panneau
Le `prompt()` natif détonnait avec le reste de l'outil. Nouveau panneau (même famille que
le panneau projet) : champ nom, annonce du rattachement automatique (« N scénario(s) de
l'OP ouvert seront rattachés »), Enter valide, Annuler ferme. La création passe ensuite
par le panneau projet habituel comme avant.

### Ajouté — récap du rattachement automatique dans le panneau projet
Un projet créé rattache d'office les scénarios de l'OP ouvert (comportement v4.3 conservé),
mais rien ne le disait : le panneau projet affiche désormais « N scénario(s) rattaché(s)
automatiquement à la création » le jour de la création, avec l'invitation à ajuster les
étiquettes.

## [4.4.1] — 2026-09-08

Correctif robustesse remonté par l'audit externe (revue Hermes) de la 4.4.0 : collision
d'identifiants à la création.

### Corrigé — deux objets créés dans la même milliseconde avaient le même id
Les scénarios, lignes, références et OP recevaient un id `"s"+Date.now()` (idem l/r/o).
Deux créations dans la même milliseconde — double-clic sur « Dupliquer » ou
« + Ajouter un scénario », gestes scriptés — produisaient le **même id** : `data.find(id)`
pointait alors au mauvais endroit, un scénario en écrasait un autre, un projet pouvait
taguer le mauvais scénario. Reproduit pendant l'audit (5 copies → 1 seul id) ; probabilité
faible en usage calme mais corruption silencieuse quand ça arrive.

- Nouveau helper `uid(prefix)` : `prefix + Date.now().toString(36) + aleatoire` — le
  pattern déjà utilisé pour essais/prélèvements/outils/logements, étendu à s/l/r/o.
  `pj` reste géré par `normalizeProjet` (déjà aléatoire).
- Les 15 sites de création concernés passent par `uid()` (migrations legacy, import ancien
  format, création ligne/référence/OP/scénario, duplication).
- `runTests()` : 2 nouveaux tests (200 ids générés d'affilée tous uniques, préfixe respecté).

Aucun changement de format de données : les id existants ne sont pas touchés, seule la
génération des nouveaux change.

## [4.4.0] — 2026-09-08

Repart de la discussion sur la logique d'atelier réelle : très peu de données saisies par
Matis à ce stade, et Benjamin veut clarifier AVANT que la saisie s'accélère la relation entre
« ce qui tourne en série sur la machine » et « les projets qui organisent le travail dessus ».
Décision : chaque OP a un seul scénario en production, immuable au sens où il s'affiche
toujours (pas au sens où il serait figé/non éditable) ; les projets s'organisent PAR-DESSUS,
une fois cette brique posée.

### Ajouté — le scénario en production, un seul concept
Jusqu'ici, le badge ★ (`baseline`, scénario de comparaison base 100) et le statut « En série »
étaient deux champs indépendants qui pouvaient diverger sans que rien ne le signale — un
scénario ★ qui ne serait pas réellement en série n'a pourtant aucun sens dans cet outil.
Unifiés : `normalizeScenario()` force `statut:"serie"` dès que `baseline:true` sur toute
donnée chargée (fichier ancien, import, édition manuelle du JSON). L'interface l'empêche
désormais de diverger à la source :
- `appliquerChangementStatut()` refuse de sortir un scénario ★ de « En série » directement
  (message expliquant qu'il faut d'abord désigner un autre scénario comme référence) ;
- `statutSelectHTML()` affiche un verrou 🔒 avec info-bulle sur le menu déroulant du scénario
  en production, sans pour autant le rendre inerte : un changement tenté déclenche le refus
  ci-dessus puis se réaffiche correctement au re-rendu.

### Ajouté — promotion et rétrogradation
`promouvoirEnProduction(sc)` : désigner un scénario comme nouvelle référence (bouton ★ ou
menu statut sur « En série ») retire le badge à l'ancien et le rétrograde en **« Validé »**
(jamais « Abandonné » — il n'a rien raté, il a juste été remplacé), avec une date de statut
posée si elle manquait. Un `confirm()` annonce l'échange avant qu'il n'ait lieu (« Faire de
« X » le scénario en production ? Il remplace « Y » … son statut passera à « Validé » ») ;
annuler ne change rien. Le clic sur la pastille ★ et le passage du menu statut à « En série »
partagent désormais ce même chemin (`onInputChange` route les changements de
`select.statut-select` vers `appliquerChangementStatut` plutôt que l'écriture générique de
champ).

### Ajouté — visibilité toujours acquise, indépendante des statistiques
`scenariosVisibles()` (filtre réel du bandeau, v4.3) exempte désormais le scénario en
production : il reste dans la liste même si le projet actif ne le contient pas, ou si aucun
projet ne le mentionne du tout — c'est la référence de l'OP, elle ne doit jamais disparaître
pendant qu'on travaille filtré sur un projet. Cette exemption est strictement une exemption
d'AFFICHAGE : `projetContientScenario()` et `statsProjet()` restent inchangées, un scénario en
production non étiqueté dans un projet ne compte donc jamais dans les statistiques de ce
projet malgré sa présence à l'écran. Décision pesée explicitement pour ne pas fausser les
chiffres qu'un projet remonte sur ce qu'il couvre réellement.

### Modifié — info-bulle du badge ★ (pas de renommage)
Le libellé « ★ Scénario réf. » n'est pas renommé (déjà changé une fois en 3.14.0, éviter la
valse d'intitulés dans les rapports et habitudes). Son info-bulle est en revanche étoffée pour
expliquer, sans ambiguïté, que le désigner en fait le scénario en production (statut verrouillé
sur « En série », visibilité garantie même filtré par un projet).

### Portée volontairement non étendue
Le point de départ conceptuel de cette version — poser d'abord toute l'arborescence
lignes/références/OP avec leur scénario en production, PUIS créer des projets par-dessus —
reste pour l'instant une convention d'usage à transmettre à Matis, pas une contrainte imposée
par le logiciel : rien n'empêche techniquement de créer un projet avant d'avoir posé de
scénario en production sur l'OP. Aucune UI de "workflow guidé" n'a été ajoutée ; un ajustement
pourra suivre si l'usage réel montre que la convention seule ne suffit pas.

### Tests
129/129 (6 ajoutés) : `normalizeScenario` verrouille le statut à `serie` quand `baseline` est
vrai ; `appliquerChangementStatut` refuse de sortir le scénario en production de « En série » ;
`promouvoirEnProduction` bascule la référence et rétrograde l'ancien en « Validé » lors d'une
confirmation acceptée, n'effectue aucun changement si elle est refusée ; `scenariosVisibles`
inclut le scénario en production même non étiqueté dans le projet actif tout en le laissant
absent du calcul de `projetContientScenario` pour ce même projet.

Vérifié en session, au-delà des tests automatisés : verrou visuel 🔒 affiché sur le menu statut
du scénario ★, tentative de changement direct refusée avec message et menu réaffiché sur sa
vraie valeur après re-rendu ; clic sur ★ d'un autre scénario déclenchant le `confirm()` exact
annoncé, ancien scénario repassé en « Validé », nouveau en « En série » ; round-trip complet
vers la 3.19.2 réussi (lignes, essais, prélèvements et le champ `baseline` intacts — aucun
changement de structure racine, seul le comportement applicatif évolue).

## [4.3.0] — 2026-09-08

Correctif de fond suite à un retour d'usage direct de Benjamin : le filtre de projet livré
en 4.1/4.2 ne faisait que du cosmétique — activer un projet changeait le bandeau de cartes
mais ne touchait jamais à la liste des scénarios sur laquelle on travaille au quotidien.
Deux mécanismes de filtrage qui ne se parlaient pas, d'où le symptôme remonté : « je clique
sur une ligne, ça m'affiche des projets qui n'ont rien à voir ».

### Corrigé — bug réel : projet sans étiquette visible sur toutes les lignes
`projetVisibleSurLigne()` traitait tout projet à 0 étiquette comme visible partout, sans
distinction. Nouveau champ `projet.ligneCreation` (posé à la création) : un projet sans
étiquette n'est désormais visible **que sur la ligne où il a été créé**. Comportement legacy
(visible partout) conservé uniquement pour un projet créé avant la 4.3, qui n'a pas ce champ
— pour ne pas le faire disparaître sans explication à la mise à jour.

### Ajouté — le filtre scope réellement le travail
Nouvelles fonctions `opOrganiseParProjets()` et `scenariosVisibles()` :
- si aucun scénario de l'OP courant n'est étiqueté dans un projet, rien n'est filtré —
  comportement identique à avant l'existence des projets, pour ne rien changer à qui ne s'en
  sert pas ;
- dès qu'au moins un scénario de cet OP appartient à un projet, et qu'un projet précis est
  actif, la liste se scope réellement : seuls les scénarios de ce projet s'affichent
  (`renderTabs()`). Les autres restent dans l'outil, simplement masqués.

`render()` reconduit `activeId` vers le premier scénario encore visible si le filtre masque
celui qui était ouvert — jamais un panneau de détail affichant un scénario que la liste dit
ne pas montrer. Un état vide dédié (« Aucun scénario de « X » sur cet OP », avec un bouton
« Voir tous les scénarios de cet OP ») couvre le cas où le projet actif ne touche rien ici,
plutôt qu'un écran vide sans explication ni échappatoire.

Le numéro de chaque tuile reste calculé sur la liste complète de l'OP, pas sur la liste
filtrée — sinon « le scénario 3 » changerait de sens selon le projet ouvert.

### Modifié — création d'un projet
« Créer un projet ici » rattache désormais **tous les scénarios de l'OP ouvert**, pas
seulement celui affiché au moment du clic (l'ancien mécanisme, fragile : un projet créé sans
scénario actif restait vide et devenait le « fantôme visible partout » du bug ci-dessus).
L'association à la ligne se fait donc directement par l'acte de création, sans dialogue
supplémentaire — on affine ensuite au cas par cas avec les étiquettes des cartes de scénario.

### Ajouté — documentation intégrée
La section « Comment ça marche » de l'outil (icône ⓘ) n'avait jamais été mise à jour depuis
l'arrivée des projets — corrigé, avec une explication du filtre réel ci-dessus.

### Portée volontairement non étendue
La synthèse comparative, l'export CSV et l'impression restent **non filtrés** par le projet
actif — ce sont des vues de comparaison où voir l'ensemble reste souvent le but recherché,
y compris en travaillant principalement dans un projet. Seul le bandeau de travail quotidien
(`renderTabs`) applique le filtre réel.

### Tests
123/123 (10 ajoutés) : projet neuf visible sur sa ligne de création et caché ailleurs,
compatibilité d'un projet legacy sans ce champ, `opOrganiseParProjets()` vrai/faux selon
qu'un scénario de l'OP est étiqueté ou non, `scenariosVisibles()` dans les trois états (aucun
filtre, OP non organisé, OP organisé avec projet actif ne contenant rien ici — liste vide et
non un repli silencieux sur tout).

Vérifié en session : projet créé avec 3 scénarios auto-rattachés, un retiré manuellement puis
absent de la liste filtrée sans être supprimé de l'outil ; bascule automatique du scénario
ouvert quand le filtre le masque ; état vide avec échappatoire fonctionnelle ; bug d'origine
reproduit puis confirmé corrigé (un nouveau projet sur EMAG 1 n'apparaît plus sur Step 3) ;
round-trip complet vers la 3.19.2 toujours réussi (lignes/scénarios/prélèvements intacts).

## [4.2.0] — 2026-09-08

Suite directe des retours d'usage sur la 4.1.x, tous traités dans cette version : ergonomie
du panneau projet, gestion des pilotes avec couleur, identité visuelle par projet, zone de
texte étendue. Décisions posées dans `CAHIER_DES_CHARGES_PROJETS_V2.md`, validées avant
codage.

### Corrigé — visibilité des actions existantes
- Le bouton d'édition d'un projet était une icône ⚙ 22×22 px transparente jusqu'au survol
  (`.pj-cfg`) — personne ne la trouvait. Remplacée par un bouton texte **« Modifier »**,
  visible en permanence, hors de la carte cliquable (`.pj-modifier`, sibling de `.pj-corps`
  plutôt que bouton imbriqué dans un bouton — l'ancien markup était `<button>` dans
  `<button>`, invalide en HTML, corrigé au passage).
- Le bouton qui enregistre le panneau projet s'appelait « Fermer » alors qu'il sauvegardait
  déjà (`enregistrerProjetInfo()` puis fermeture) — renommé **« Enregistrer »**. Aucun
  changement de comportement, seulement de l'étiquette.
- « + Créer un projet » / « + Nouveau projet » passent de `button.ghost.small` (11 px,
  transparent) à `button.primary` — aussi visibles que « + Ajouter un scénario ».
- Le tableau de bord signale maintenant qu'un OP porte des scénarios de plusieurs projets à
  la fois (pastilles colorées dans `.db-op-head`, calculées sur l'ensemble des scénarios de
  l'OP — pas seulement ceux visibles sous un filtre de projet actif, qui masquerait
  justement la cohabitation qu'il s'agit de signaler). Cette capacité existait déjà
  (modèle par étiquettes, v4.1) ; seule sa visibilité manquait.

### Ajouté — responsables gérés, avec couleur
Nouvelle liste racine `responsables: [{id, nom, couleur}]`, gérée dans Options (ajout avec
sélecteur `<input type="color">`, suppression avec confirmation). `projet.responsableId`
remplace le champ texte libre `projet.responsable` comme source de vérité en saisie — un
menu déroulant dans le panneau projet, avec une option **« + Nouveau responsable… »** qui
crée la personne à la volée sans quitter le panneau (couleur assignée automatiquement,
modifiable ensuite dans Options).

- Migration automatique : un projet issu d'un fichier antérieur (v4.0/4.1) avec un champ
  `responsable` texte libre voit ce texte devenir une entrée de la liste gérée
  (`finaliserProjetsEtResponsables`, appelée par `migrerArbre` pour les trois formats lus),
  couleur assignée par cycle sur `OUTIL_COLORS`. Aucune saisie perdue ni à ressaisir.
- Suppression d'un responsable : les projets qu'il pilotait repassent à « Aucun », jamais de
  suppression en cascade.
- Fusion : `fusionnerResponsables()` — correspondance par id ou par nom (deux « Julien »
  créés indépendamment sur deux postes ne se dupliquent pas), couleur locale jamais écrasée
  par le fichier reçu.
- La couleur du responsable habille la bordure gauche de ses cartes de projet — remplace
  l'ancien codage par statut sur cet axe. Le statut reste lisible via son badge texte,
  inchangé. Choix documenté : deux informations différentes (qui pilote / où en est le
  projet) ne doivent pas se disputer un seul axe couleur.

### Ajouté — identité visuelle par projet
Chaque projet reçoit une couleur à sa création (`OUTIL_COLORS[projets.length % ...]`,
stockée une fois pour toutes, jamais recalculée au rendu pour ne pas « sauter » d'une
session à l'autre). Appliquée à un petit point sur sa carte (`.pj-puce`) et à ses étiquettes
actives sur les cartes de scénario (`.tag-pill.on`, auparavant uniformément bleues quel que
soit le projet) — avec plusieurs projets sur un même scénario, chaque étiquette reste
identifiable sans lire son texte. Axe volontairement distinct de la couleur du responsable
(voir ci-dessus) : le confondre ferait porter deux informations différentes à une seule
couleur.

### Modifié — description du projet
Champ `problematique` (nom interne inchangé — aucune donnée à migrer) renommé
**« Description »** en interface et passé d'un `<input>` une ligne à un `<textarea>` de 5
lignes, redimensionnable : assez de place pour l'objectif et les moyens mis en œuvre, plus
seulement une phrase.

### Format de fichier : 8
`lignes` reste la racine, exactement comme les formats 5 et 7 — `responsables` et les
nouveaux champs de projet (`couleur`, `responsableId`) sont des ajouts, pas une
restructuration. Vérifié : un export produit par cette version, rechargé dans le code de la
3.19.2, restitue lignes/scénarios/prélèvements intacts ; seuls `projets` et `responsables`
lui restent invisibles.

### Hors périmètre (rappel)
Rattacher un projet à une référence disque entière reste écarté (décision v4.1.1) — deuxième
granularité d'étiquette, questions d'héritage non résolues pour un besoin quasi inexistant.

### Tests
115/115 (13 ajoutés) : défauts de `normalizeResponsable`, migration d'un `responsable` texte
libre vers la liste gérée avec couleur assignée et lien `responsableId` correct, assignation
de couleur aux projets migrés sans couleur, `prochaineCouleurLibre` (évite les doublons tant
qu'il reste une couleur libre, recycle sans exception au-delà), fusion de responsables par id
ou par nom sans duplication ni écrasement de couleur locale.

Vérifié en session, au-delà des tests automatisés : création d'un responsable à la volée
depuis le menu déroulant du panneau projet, couleur répercutée sur la bordure de carte,
suppression depuis Options sans toucher au projet, deux projets avec des couleurs
d'identité distinctes visibles sur leurs cartes et sur les étiquettes d'un scénario partagé,
repère multi-projets affiché au niveau d'un OP dans le tableau de bord, description
multi-lignes enregistrée et restituée, filtre des cartes par ligne (v4.1.1) toujours
opérationnel, fichier réel de production (format 5) chargé sans perte ni projet fantôme,
round-trip complet 4.2.0 → 3.19.2 réussi.

## [4.1.1] — 2026-09-08

Retour d'usage immédiat sur la 4.1.0 (déployée le jour même sur le domaine de test) : les
cartes de projet s'affichaient toutes, sur toutes les lignes, sans rapport avec la ligne
ouverte. Ce n'était pas voulu — juste une simplification prise en construisant la
fonctionnalité, sans peser le sens inverse du principe déjà appliqué à la navigation
(« la ligne/référence/OP ne se filtrent jamais par projet »).

### Corrigé — cartes de projet filtrées par ligne
`projetVisibleSurLigne(pj, ligneId)` décide de la visibilité d'une carte : visible si (a)
c'est le projet actif — on doit toujours pouvoir voir/désactiver ce qu'on a sélectionné, même
en étant sur une autre ligne, un projet pouvant volontairement couvrir plusieurs lignes —, ou
(b) il a déjà au moins une étiquette sur cette ligne, ou (c) il n'a **encore aucune étiquette
nulle part** (projet tout juste créé). Cette dernière règle est la plus importante : sans elle,
un projet neuf ne s'affiche nulle part et on ne peut jamais y rattacher un premier scénario.

`renderProjets()` gère trois états : la liste filtrée normale, l'absence de projet pertinent
sur la ligne courante (bandeau qui le dit explicitement plutôt que de paraître vide, avec un
lien pour voir les projets existant ailleurs), et une bascule « Voir tous les projets » /
« Filtrer sur cette ligne » — état volatil (`bandeauProjetsTousAffiches`, non persisté, comme
le filtre du tableau de bord), remis à zéro à chaque changement de ligne pour rester une
échappatoire ponctuelle plutôt qu'un réglage qui reste collé.

Les étiquettes cliquables sur les cartes de scénario restent volontairement **non filtrées** :
elles permettent de rattacher délibérément un scénario à un projet d'une autre ligne (c'est
tout l'intérêt du modèle par étiquettes face à l'ancien modèle par propriété), alors que le
bandeau du haut sert à ne montrer que ce qui est pertinent au premier coup d'œil.

Nettoyage au passage : `projetsBandeauOuvert`, un identifiant DOM vérifié dans une condition
mais ne correspondant à aucun élément (donc toujours `null`, condition sans effet réel),
retiré.

### Discuté et volontairement écarté
Rattacher un projet à une référence disque entière (plutôt qu'à des scénarios un par un) a été
envisagé puis abandonné : ça aurait introduit une deuxième granularité d'étiquette, avec les
questions d'héritage et de précédence que ça pose (une référence taguée inclut-elle les futurs
scénarios ? comment exclure une exception ?) — exactement le type d'ambiguïté que le passage de
la 4.0.0 à la 4.1.0 a cherché à éliminer. Le rattachement multi-lignes, en revanche, ne demande
aucun changement : le modèle par étiquettes le permettait déjà nativement (un projet est une
liste de scénarios, indépendamment de leur ligne).

### Tests
102/102 (5 ajoutés) : visibilité d'un projet mono-ligne sur sa ligne et sur une autre, d'un
projet cross-ligne des deux côtés, d'un projet neuf sans étiquette, et persistance de la
visibilité du projet actif hors de sa ligne.

Vérifié en session : 4 projets réels (mono-ligne EMAG 1, mono-ligne Step 3, cross-ligne, neuf)
répartis correctement entre deux lignes ; projet actif resté visible et marqué en changeant de
ligne ; bandeau « aucun projet ici » avec bouton d'échappatoire quand c'est le cas ; retour
automatique au filtre après un changement de ligne suivant un « voir tous ».

## [4.1.0] — 2026-09-08

Les projets reviennent, sur un modèle différent. Retour d'expérience et revue externe
(Hermès) sur la 4.0.0, retirée quatre jours plus tôt : elle avait mis la coupure de propriété
au-dessus de la machine (`Projet → Ligne → Référence → OP → Scénario`), forçant une ligne de
production à n'appartenir qu'à un seul projet. Une ligne physique — une machine, un coût
horaire, une référence disque — est un fait unique ; en faire la propriété exclusive d'un
projet confondait « le projet possède la machine » avec « le projet s'intéresse à certains
essais menés sur la machine ».

### Le modèle : des étiquettes, pas un propriétaire
L'arbre physique redevient racine, exactement comme avant la 4.0.0 : `lignes` n'est plus
réassigné selon le projet ouvert, toute la gymnastique `syncActiveProjet()` de la 4.0.0
disparaît. Un **projet** (`normalizeProjet`) est désormais une liste d'étiquettes
(`{ligneId, referenceId, opId, scenarioId}`) posées sur des scénarios existants, plus les
quatre informations que la 4.0.0 avait raison d'inventer : problématique, pilote, statut,
échéance.

Conséquences directes de ce choix :
- **Un scénario peut appartenir à plusieurs projets.** Le cas qu'un modèle en arbre ne peut
  pas exprimer (« cette plaquette est testée à la fois pour le coût sur EMAG 1 et pour l'état
  de surface pour Step 3 ») devient une simple étiquette de plus.
- **Pas de double comptage.** Un scénario « en série » a une seule adresse ; le tableau de
  bord additionne des scénarios uniques, jamais des copies.
- **Une étiquette peut pointer vers un scénario supprimé** entre-temps — `resoudreTag()` ne
  lève jamais d'exception dans ce cas, renvoie `null`, et `purgerTagsMorts()` nettoie
  silencieusement à chaque chargement. Ce n'est pas une perte de données : c'est une entrée de
  liste qui n'a plus de sens.
- **La navigation reste volontairement non filtrée** : le bandeau ligne/référence/OP montre
  toutes les lignes existantes, quel que soit le projet ouvert. Le cloisonnement porte sur la
  lecture (tableau de bord, cartes de projet), pas sur la vue d'ensemble de l'atelier — Matis
  n'a jamais demandé à ne plus voir Step 3 exister, il a demandé à ne pas mélanger les essais
  dans sa synthèse.

### Format de fichier : 7 (rétro-compatible en lecture)
`payloadSuivi()`, l'export manuel et la sauvegarde automatique dans le dossier local écrivent
`{ format:7, lignes, projets, activeProjetId, ... }` — **`lignes` reste à la racine, exactement
comme le format 5.** C'est la différence majeure avec le format 6 de la 4.0.0 : une version
antérieure à la v4 (3.19.x et avant) ouvre un fichier format 7 sans problème et affiche toutes
les lignes et mesures ; seul `projets` lui est invisible, puisqu'elle ne le lit pas. Vérifié en
session : un export produit par cette version, rechargé dans le code de la 3.19.2, restitue
les lignes, les 3 scénarios et l'intégralité des prélèvements.

`migrerArbre()` remplace `lireProjets()`/`lignesDepuisArbre()` des versions précédentes et unifie
la lecture des trois formats en un seul point d'entrée (chargement, historique, point de
reprise, import) :
- **format 5 ou 7** (`lignes` à la racine) → lu directement, `projets` reconstruit uniquement
  s'il a la forme d'étiquettes (`tags`) ;
- **format 6** (4.0.0, projets propriétaires) → les lignes de chaque ancien projet sont
  aplaties dans l'arbre commun, **et un projet-étiquettes est reconstruit avec la même
  métadonnée** (nom, problématique, pilote, statut, échéance) pointant vers les scénarios
  désormais dans l'arbre partagé. Une personne qui a ouvert la 4.0.0 avant son retrait ne perd
  ni ses mesures ni son regroupement — contrairement au garde-fou de la 3.19.2, qui préservait
  les mesures mais abandonnait le regroupement.

### Interface
- **Cartes de projet** (`renderProjets`, `projetCarteHTML`) au-dessus du bandeau
  ligne/référence/OP, qui reste entièrement visible et navigable — le projet est un filtre de
  lecture, pas un niveau de navigation physique de plus. Cliquer une carte l'active comme
  filtre (fil d'Ariane, tableau de bord) ; un second clic la désactive.
  Chaque carte affiche : nombre de scénarios étiquetés, lignes touchées, essais, scénarios en
  série, gain annuel acquis (calculé via `dansContexteOp` + `bilanAnnuel`, sans toucher aux
  globales de navigation), pilote, statut, échéance en J−n **sans notion de retard** — un essai
  qui glisse dans un atelier est subi, pas fautif.
- **Aucun bandeau si aucun projet n'existe** : un simple lien « + Créer un projet ». Les
  projets restent facultatifs, l'outil se comporte à l'identique sans eux.
- **Étiquettes cliquables sur chaque carte de scénario** (`.tag-pill`) : ajoute ou retire le
  scénario d'un projet en un clic, sans ouvrir de panneau. Répond littéralement à la demande de
  Matis (« sélectionner le projet qu'on veut pour renseigner les données ») par un mécanisme
  différent : **créer un scénario pendant qu'un projet est ouvert l'y étiquette
  automatiquement** ; dupliquer un scénario fait hériter la copie des mêmes projets que
  l'original, pour qu'un test de variante ne sorte pas silencieusement de sa campagne.
- **Panneau d'édition de projet** : nom, problématique, pilote, statut, échéance. La
  suppression d'un projet ne touche à **aucune donnée physique** — seules les étiquettes
  disparaissent, les scénarios et essais restent dans l'outil. Contraste volontaire avec la
  4.0.0, où supprimer un projet supprimait ses lignes.
- **Tableau de bord filtrable par projet** (`<select>`, un projet = potentiellement plusieurs
  lignes désormais), réglé sur *tous les projets* par défaut.

### Fusion
`fusionnerLignes()` retrouve sa forme d'avant la 4.0.0 (fusion par identifiant, sans paramètre
de préfixe de projet). `fusionnerProjetsTags()` la complète : un projet inconnu arrive en
entier, un projet connu reçoit les étiquettes qui lui manquent, **sans jamais toucher à son
nom, son pilote, son statut ou son échéance locaux** — même règle que pour les outils et les
conditions de coupe. Beaucoup plus simple que la fusion au niveau projet de la 4.0.0 : fusionner
des listes d'identifiants ne demande aucun arbitrage essai-par-essai.

### Tests
97/97 (24 ajoutés) : défauts de `normalizeProjet` ; résolution d'étiquette valide et morte sans
exception ; purge d'étiquettes mortes ; bascule d'appartenance ; migration depuis un format 6
synthétique avec vérification que la métadonnée et le regroupement survivent et qu'aucun
prélèvement n'est perdu ; lecture des formats 5 et 7 ; fusion de projets-étiquettes (projet
inconnu ajouté, étiquette manquante fusionnée, nom et pilote locaux jamais écrasés).

Vérifié en session, au-delà des tests automatisés : deux projets réels créés, un même scénario
étiqueté dans les deux simultanément (le cas que la 4.0.0 ne pouvait pas exprimer) ; navigation
ligne/référence/OP restée complètement visible avec un projet actif ; tableau de bord filtré
sur un seul projet puis remis à zéro ; export de cette version rechargé avec succès dans le
code de la 3.19.2 (lignes, scénarios et prélèvements intacts, projets invisibles comme prévu) ;
le fichier réel de production le plus récent (format 5, 3 scénarios, 32 prélèvements) chargé
sans perte et sans création de projet fantôme.

## [3.19.2] — 2026-09-08

Retour arrière : la 4.0.0 est retirée de la production le temps de trancher si une ligne doit
appartenir à un seul projet ou pouvoir être suivie dans plusieurs. Décision assumée de décider
avant que des campagnes entières soient rangées d'une façon qu'il faudrait défaire ensuite.

> **Superseded.** Cette version a été la production le temps de trancher la question ci-dessus.
> Elle est remplacée par la 4.1.0 (voir plus bas), qui répond à la question : le projet devient
> une étiquette posée sur des scénarios, pas un propriétaire de la ligne physique. Conservée
> sur la branche `rollback/3.19.2` comme filet de secours.

### Pourquoi un retour arrière brut aurait été dangereux
Vérifié, pas supposé : la 3.19.1 face à un `localStorage` en format 6 ne trouve pas
`parsed.lignes`, conclut qu'elle démarre à neuf et **affiche le jeu d'exemple**. Les vraies
mesures restent présentes dans le navigateur mais invisibles, et la première saisie les écrase.
C'est exactement l'incident du 27/08/2026 documenté plus bas dans ce fichier — une migration
produisant un arbre vide qui masque silencieusement les vraies données.

### Garde-fou ajouté
`lignesDepuisArbre()` lit indifféremment `lignes` (format 5) et `projets` (format 6, dont les
lignes sont aplaties dans l'arbre unique de cette version). Appliqué au chargement, aux **deux**
chemins de restauration (historique et point de reprise — la 4.0 y écrivait aussi des `projets`)
et à l'import de fichier. Aucune donnée n'est perdue ; seul le regroupement par projet
disparaît, et il revient si la 4.0 est redéployée.

Vérifié : deux projets en format 6 → deux lignes, 31/31 prélèvements, préservés après
sauvegarde ; format 5 inchangé ; import d'un `.json` format 6 accepté ; 73/73 tests.

### Note de version affichée aux utilisateurs
Explicite sur le fait que les projets sont *mis en attente* et que les données saisies
entre-temps sont reprises — quelqu'un qui a vu les projets ce matin doit comprendre pourquoi
ils ont disparu, sinon il conclura à une perte.

## [4.0.0] — 2026-09-08

Nouveau niveau racine : les **projets**. Demande de Matis — un nouveau technicien process
(Julien) mène désormais des essais sur Step 3 qui n'ont rien à voir avec EMAG 1, et les deux
campagnes se retrouvaient dans le même arbre, la même synthèse et le même tableau de bord.

Hiérarchie : `Projet → Ligne → Référence → OP → Scénario → Essai → Prélèvement`.

### Choix d'architecture
- **`lignes` reste la variable « lignes du projet actif »**, exactement comme `data` est déjà
  « scénarios de l'OP active ». Les ~90 points du code qui manipulent `lignes` n'ont pas été
  touchés. Contrepartie identique à celle de `data`/`config` : quand `lignes` est réassigné
  (filter, defaultLignes…), il faut le recopier dans le projet — rôle de `syncActiveProjet()`,
  appelé par `saveData()` à côté de `syncActiveOp()`.
- **Une ligne appartient à un seul projet** (arbre, pas graphe). Mettre EMAG 1 dans deux
  projets suppose de la dupliquer, et les scénarios divergeront ensuite. C'est le choix
  difficile à défaire ; il correspond à la demande telle qu'elle a été formulée, et un modèle
  en graphe coûtait trois fois le prix pour un besoin qui n'existe pas encore.
- `appliquerArbre()` factorise la remise en place d'un arbre complet (chargement, historique,
  point de reprise, import) — la logique était dupliquée quatre fois.

### Format de fichier 5 → 6
- `lireProjets()` accepte indifféremment les deux formats ; un arbre format 5 est migré à la
  volée dans un projet unique nommé d'après sa première ligne (« Optimisation EMAG 1 »), avec
  la problématique « Coût et qualité » pré-remplie.
- **Point de reprise automatique posé avant la migration** (`backupSnapshot`), en plus de
  l'historique glissant existant.
- Les points de reprise et l'historique antérieurs à la v4 n'ont que des `lignes` : ils restent
  restaurables via le même `lireProjets()`.
- **Sens unique** : un fichier exporté en format 6 ne s'ouvrira pas dans une version antérieure
  à la 4.0. Signalé dans les notes de version, à répercuter auprès de toute personne qui
  garderait une copie locale ancienne.

### Champs du projet
`nom`, `problematique`, `responsable` (le pilote de CE projet), `statut`
(encours/pause/termine/abandonne), `dateCible` facultative, `creePar`/`creeLe`.
Pas de gestion de rôles ni de permissions : l'outil n'a pas d'authentification et n'en aura pas
— `creePar` sert la traçabilité, la convention d'équipe fait le reste, et le mode consultation
verrouillé (v3.16) couvre déjà la protection contre les modifications involontaires.

### Interface
- Sélecteur en **cartes** (`renderProjets`), pas une quatrième barre grise : quatre barres
  empilées auraient transformé le haut de l'écran en pile de bandeaux, et le projet est un
  changement de contexte complet, pas une sélection de plus au même niveau que la ligne ou l'OP.
- Chaque carte porte de quoi piloter un portefeuille : lignes, OP, scénarios, essais, scénarios
  passés en série, gain annuel acquis, pilote, statut, échéance.
- Échéance affichée en J−n, **sans badge « en retard »** : dans un atelier, un essai glisse pour
  des raisons subies (dispo machine, dispo bruts, priorité client) et un voyant rouge
  n'apprendrait rien à personne.
- Panneau d'édition du projet, avec suppression protégée (impossible s'il ne reste qu'un projet,
  confirmation détaillant ce qui disparaît, point de reprise posé avant).
- Le projet ouvre le fil d'Ariane du bandeau dès qu'il y a plus d'un projet.

### Fusion
`fusionnerProjets()` ajoute le niveau projet : un projet inconnu arrive en entier, un projet
connu voit ses lignes fusionnées. Le paramétrage local du projet (nom, pilote, statut,
échéance) n'est jamais écrasé par le fichier reçu — même règle qu'aux niveaux inférieurs.
Ce niveau devient nécessaire maintenant que plusieurs personnes saisissent en parallèle : sans
lui, fusionner deux fichiers ferait disparaître le projet de l'autre.

### Tableau de bord
Bascule « projet ouvert / tous les projets », **tous par défaut** — c'est la vue que Matis avait
avant, et celle qu'il perdrait sans elle.

### Tests
83/83 (10 ajoutés) : migration 5→6 (projet unique, nom repris, aucun prélèvement perdu, migration
signalée), relecture format 6 sans migration, statut par défaut, et fusion au niveau projet
(projet inconnu ajouté, ligne reçue rattachée au projet connu, nom et pilote locaux préservés).

### Validation sur données réelles
La migration a été éprouvée sur le dernier export de production avant bascule
(`rev16`, 07/09/2026, format 5, produit par la 3.19.1 — 1 ligne, 1 référence, 1 OP,
3 scénarios, 32 prélèvements, 7 suggestions) :

| contrôle | résultat |
|---|---|
| prélèvements avant / après migration | 32 / 32 |
| scénarios, baseline, statuts | conservés à l'identique |
| backlog | 7 / 7 |
| onglet actif (ligne › référence › OP › scénario) | restitué |
| projet créé | « Optimisation EMAG 1 », problématique pré-remplie |

Aucune perte, aucune exception. Le test a été mené sur une copie servie en local ; le fichier
de production n'est pas versionné (voir README, § Confidentialité).

### Points ouverts — pour la revue externe
Décisions assumées de cette version, listées ici parce qu'elles sont les plus discutables et
les plus coûteuses à défaire :

1. **Arbre et non graphe.** Une ligne appartient à un seul projet. Suivre EMAG 1 dans deux
   projets distincts suppose de la dupliquer, et les scénarios divergeront ensuite. Choix fait
   pour coller à la demande telle que formulée ; un modèle en graphe (ligne partagée, scénarios
   référencés) coûtait environ trois fois le prix. **Question ouverte** : est-ce que le besoin
   « même machine, deux problématiques suivies séparément » va apparaître, et à quelle échéance ?
2. **`lignes` reste une variable globale pointant sur le projet actif**, sur le modèle de
   `data`/`config` pour l'OP active. Cela a évité de toucher ~90 points d'appel, au prix d'un
   invariant à tenir : toute réassignation de `lignes` doit être suivie d'un `syncActiveProjet()`.
   Aujourd'hui garanti par `saveData()`, plus un filet dans `syncActiveProjet()` qui recrée un
   projet si l'arbre se retrouve sans racine. **Question ouverte** : cet invariant tient-il face
   aux chemins d'erreur (import interrompu, quota atteint en cours de bascule de projet) ?
3. **Format 6 à sens unique.** Les fichiers antérieurs s'ouvrent, l'inverse est faux. Aucun
   garde-fou côté anciennes versions : elles afficheront « Aucune donnée reconnue ». **Question
   ouverte** : faut-il un message explicite côté nouvelle version quand elle détecte qu'un
   fichier a été produit par une version plus récente qu'elle ?
4. **Défaut d'import inchangé.** « Remplacer tout » reste le bouton primaire, décision prise en
   3.16.1 quand une seule personne saisissait. Avec l'arrivée d'un second technicien process,
   c'est devenu le bouton qui écrase le travail de l'autre. Non modifié dans cette version pour
   ne pas changer un défaut sans arbitrage explicite. **Question ouverte** : inverser ?
5. **Échéance sans notion de retard.** `dateCible` est affichée en J−n, sans badge ni statut
   automatique « en retard ». Motif : dans un atelier, un essai glisse pour des raisons subies
   (disponibilité machine, disponibilité bruts, priorité client) et un voyant rouge n'apporte
   pas d'information exploitable — voire nuit, sur un écran visible par le client.

### Anomalie découverte hors périmètre de cette version
Vérifié sur la 4.0.0 mais préexistant : dans le module Marposs, coller une seconde extraction
**écrase la première** (`es.marposs.releves = rows`). Un essai mené sur deux jours ne peut pas
être saisi sans perdre la moitié des relevés, et rien ne le signale. Remonté par l'utilisateur
sous la forme d'une demande d'évolution (« Essais en plusieurs parties ») ; c'est en réalité une
perte de données silencieuse. À traiter en priorité dans une version ultérieure.

## Non versionné — 2026-09-05

Mentions de paternité. **`TOOL_VERSION` volontairement inchangé** : le bandeau « Nouveautés »
s'ouvre dès que la version stockée diffère, et cette modification ne concerne ni les
utilisateurs de l'outil ni le client. Elle n'a donc pas d'entrée dans `NOUVEAUTES`.

- En-tête de commentaire en tête du fichier source : conception et développement, mention de
  droits, et précision que le logo SPK identifie le contexte d'utilisation sans valoir cession
  des droits sur le code. Précise aussi que la mention porte sur le logiciel, pas sur les
  données métier saisies dedans.
- Pied de page écran : « Conception et développement : Benjamin Rouquette — © 2026, tous droits
  réservés ».
- Pied de page imprimé (documents qui partent chez le client) : formulation volontairement plus
  sobre, « outil conçu et développé par Benjamin Rouquette », sans réserve de droits — une
  mention de copyright sur un livrable client appelle des questions qui n'ont pas à se poser
  dans ce contexte.

## [3.19.1] — 2026-09-05

Trouvé en rejouant le jeu de données de la revue externe sur la version courante.

### Corrigé
- Vue d'ensemble : un logement dont une valeur est **saisie mais inexploitable** (0 arête,
  charnière à 0, prix négatif) affichait « Coût — » sans explication, alors que la cause était
  lisible juste au-dessus dans la même tuile. `apercuLogementHTML()` distingue désormais deux
  situations qui n'appellent pas le même geste : « Manque : … » (case pas encore remplie, en
  ambre) et « Coût non calculable : … » (valeur présente qui bloque le calcul, en rouge).

### Tests
73/73 (3 ajoutés) : 0 arête signalé comme bloquant et non comme manquant, cases vides
listées comme manquantes.

### Relance du jeu de stress externe sur la 3.19.1
Aucune régression, aucune exception. Rappel des comportements confirmés : cycle de la baseline
ramené à 100 (par définition), repli sur l'indice quand le cycle détaillé est incomplet
(1 logement sur 2 renseigné), `plaquettes: null` sans division par zéro sur 0 arête, rebut 50 %
à 7 €/pièce, seuil de bascule déclaré impossible sur un scénario perdant, charnière réelle
arrêtée à 50 pièces quand la tolérance est franchie au milieu, mesure de l'ancien format EMAG 1
correctement relue. Le volume négatif — dont le test n'avait jamais tourné dans le script
d'origine, un mauvais chemin d'accès l'ayant fait échouer silencieusement — est bien neutralisé
et affiche le bandeau d'alerte ajouté en 3.17. Les trois niveaux de protection du quota se
comportent comme prévu sous échec d'écriture provoqué. 70 puis 73 tests internes au vert.

## [3.19.0] — 2026-09-05

Sécurisation du stockage. Le risque le plus sérieux de l'outil n'était pas un calcul faux :
c'était `saveData()` qui échouait sur quota dépassé en ne mettant à jour qu'une **pastille de
22 px avec une info-bulle**. Quelqu'un qui saisit des relevés devant une machine ne survole
jamais une pastille — il pouvait travailler une heure sur des données écrites nulle part et
tout perdre en fermant l'onglet.

### Ajouté — gestion du quota en trois niveaux
1. **Récupération automatique.** Sur échec d'écriture, `libererEspaceHistorique()` purge
   l'historique glissant (5 instantanés complets, soit plusieurs fois le poids du suivi) et
   réessaie. Silencieux et volontairement : un point de reprise vaut moins que les mesures en
   cours de saisie.
2. **Alerte franche** si le mur est réel : une modale unique (`quotaPanneSignalee` évite une
   fenêtre par frappe) listant les actions dans l'ordre — exporter d'abord, déplacer les pièces
   jointes ensuite — et un **bandeau rouge permanent** en haut de page tant que dure la panne,
   avec le bouton « Exporter le suivi maintenant » dedans. Le bandeau disparaît dès qu'une
   sauvegarde repasse.
3. **Prévention** dès 3,5 Mo (`QUOTA_ALERTE`) : avertissement unique accompagné de
   `detailPoidsTexte()`, qui nomme les pièces jointes les plus lourdes.

`inventairePoids()` recense les pièces jointes **intégrées au fichier** (fiche outil de l'OP,
plans d'outil, images de suggestions) en ignorant celles du dossier local, qui ne coûtent rien
au quota — les confondre enverrait l'utilisateur alléger le mauvais fichier.

### Modifié — fiche outil de l'OP alignée sur les plans
`op.ficheOutil` acceptait jusqu'à **6 Mo en base64**, assez à elle seule pour saturer les ~5 Mo
de `localStorage` et bloquer l'enregistrement des mesures. Elle passe par
`attacherPieceJointe()`, la règle unique désormais partagée avec les plans d'outil :
dossier local s'il est connecté, sinon base64 sous 500 ko, sinon refus expliqué. Les fiches
jointes avant cette version n'ont pas de champ `stockage` : elles sont traitées comme intégrées
au fichier, restent lisibles et ne sont pas migrées d'office.

`ouvrirPieceJointe()` factorise l'ouverture quel que soit le mode de stockage.

### Non modifié — vérifié
Les images de suggestions étaient déjà redimensionnées côté client (1000 px de large, JPEG
qualité 0,82, soit ~100 à 200 ko) : elles ne posent pas le même problème, rien à changer.

### Tests
70/70 (2 ajoutés) : `inventairePoids()` ne compte que les pièces intégrées au fichier et
ignore celles du dossier local, et trie du plus lourd au plus léger. Les trois niveaux ont été
éprouvés en session en interceptant `Storage.prototype.setItem` : récupération silencieuse
après purge de l'historique, modale + bandeau si le mur persiste, pas de seconde modale sur les
sauvegardes suivantes, retour à la normale une fois la place libérée.

## [3.18.0] — 2026-09-05

### Ajouté — vue d'ensemble de la composition
Le « premier coup d'œil » tenait dans `.config-resume` : une ligne en 11 px mono, `--ink-faint`,
qui concaténait toutes les plaquettes bout à bout. Cette ligne essayait d'être deux choses à la
fois — l'étiquette d'un volet repliable **et** la vue d'ensemble du scénario. Elle était
dimensionnée comme une note de bas de page et lue comme un tableau de bord.

`compositionApercuHTML()` lui donne son propre bloc, **hors du volet repliable** donc visible
que la composition soit ouverte ou fermée : une tuile par logement (référence, charnière avec la
durée de vie réellement observée, prix/arêtes, €/pièce en bleu), chiffres à 19 px, en-tête avec
le compte d'outils et le coût outillage total à 22 px. Les données manquantes sont listées sous
la tuile concernée (« Manque : référence, prix ») au lieu d'être découvertes plus tard dans un
calcul qui ne tombe pas. L'ancienne ligne de résumé devient ce qu'elle aurait dû rester : une
étiquette (« outils, plaquettes, conditions de coupe — 3 fiches »).

### Ajouté — fiches outil repliables
`.outil-carte` passe de `<section>` à `<details>`, **fermé par défaut**, avec un `<summary>`
lisible : n° d'outil, correcteur, type, logements, badge plan, coût de l'outil. L'état ouvert
est mémorisé dans `outilsOuverts` (même mécanique que `essaisOuverts`) et survit aux re-rendus.
Avec l'aperçu au-dessus, on ne déplie que ce qu'on veut modifier.

### Ajouté — plan par outil (PDF ou image)
Nouveau champ `outil.plan`, distinct de `op.ficheOutil` (qui couvre toute l'opération et reste
inchangé). Deux modes de stockage, choisis automatiquement :
- **dossier local connecté** → le fichier est écrit via `writePhotoBlob()` sous le nom
  `plan_<scénario>_<outil>_<horodatage>.<ext>`, seul le nom est stocké dans le JSON. Mode
  recommandé et sans limite gênante.
- **sans dossier** → base64 dans le fichier de suivi, mais **uniquement sous 500 ko**. Au-delà,
  l'outil refuse et explique : `localStorage` plafonne autour de 5 Mo pour l'intégralité du
  suivi, deux plans de 1,5 Mo suffiraient à le saturer et à bloquer l'enregistrement des
  mesures. Le message indique le chemin pour connecter le dossier.

Retirer un plan stocké en dossier ne supprime que le lien, pas le fichier — c'est dit dans la
confirmation.

### Tests
68/68 (3 ajoutés) : `normalizeOutil` pose `plan: null` par défaut et conserve un plan existant
à l'identique, y compris à travers `normalizeScenario` — un plan perdu au rechargement aurait
été une disparition silencieuse.

## [3.17.0] — 2026-09-05

### Modifié — composition du scénario : fiches au lieu d'un tableau
Le bloc de saisie des outils était un tableau de 15 colonnes rendu en 11 px, avec
`table-layout:fixed` et des largeurs en pourcentage. La colonne « N° outil » recevait 6 % de
920 px — environ 55 px — pour y empiler trois champs (numéro, correcteur, type d'outil), et la
référence plaquette 20 à 30 % pour une chaîne du genre `CNGX 120716 T02020 LKT640 (κr 85°)`.
Avec `overflow:hidden` sur les cellules et `text-overflow:ellipsis` sur les entrées, tout était
tronqué : on ne pouvait pas relire ce qu'on venait de saisir.

Le problème de fond n'est pas la largeur, c'est la nature de l'objet : 15 colonnes pour 2 à 4
lignes, ce n'est pas un tableau, c'est un formulaire déguisé. Il est donc rendu comme un
formulaire.

- **Une fiche par outil** (`outilCarteHTML`), **un bloc par logement** (`logementBlocHTML`),
  chaque champ avec son libellé au-dessus et une largeur dimensionnée sur son contenu :
  `--oc-court` 110 px (correcteur), `--oc-moyen` 170 px (logement, code article),
  `--oc-large` 300 px minimum extensible (référence plaquette, type d'outil), `--oc-num` 96 px
  (valeurs numériques). Mesuré : la référence plaquette dispose de 505 px à 1440 px de large,
  contre ~200 px tronqués auparavant.
- **Champs groupés par nature** : Plaquette (prix, arêtes, charnière + durée de vie réelle),
  Conditions de coupe (Vc, f, κr, et rε/ap si Fr·Fa est actif, temps coupe/déplacement si le
  cycle détaillé l'est), Coût (€/arête, €/pièce, calculés, sur fond bleu et calés à droite).
- **Taille de saisie 11 → 14 px**, libellés 10 → 11 px.
- **Plus de `text-transform:uppercase` sur les libellés de champ** : Vc, f, κr, rε, ap sont des
  notations sensibles à la casse, elles s'affichaient « VC », « KR », « RE ». Les intitulés de
  groupe (mots ordinaires) restent en capitales.
- **Le tableau compact est conservé pour l'impression et le rapport client** — rien n'y est
  saisissable et la compacité y a du sens. La branche interactive de `logementRowHTML` a été
  supprimée plutôt que laissée en double entretien ; `outilRowsHTML` perd son paramètre
  `interactive`.
- Vérifié sans troncature de 820 à 1440 px de large (contrôle `scrollWidth > clientWidth` sur
  tous les champs, avec des valeurs longues réalistes).

### Ajouté — volume annuel invalide signalé
Un volume annuel négatif ou nul faisait renvoyer `null` à `volumeAnnuel()`, donc disparaître
silencieusement le bandeau de production, les gains en €/an, les heures machine et la
consommation annuelle de plaquettes. Le champ porte bien `min="0"`, mais rien n'empêche la
valeur d'arriver par un import — c'est exactement ce que le jeu de données de la revue externe
contenait. `volumeInvalideHTML()` affiche désormais un bandeau rouge nommant la référence, la
valeur fautive et le chemin pour la corriger, et précise que les chiffres ne valent pas zéro :
ils ne sont pas calculés. Rien n'est affiché tant que le champ est simplement vide.

### Tests
65/65 au vert. Contrôles complémentaires en session : saisie toujours enregistrée après
refonte (les gestionnaires sont liés aux classes et aux `data-*`, conservées), voie impression
produisant bien le tableau et aucune fiche, bandeau volume affiché pour −5000 et 0, absent
pour un champ vide et pour 200 000.

## [3.16.1] — 2026-09-05

Réglage du dosage de la fonction précédente : la fusion est prête, elle ne doit pas pour
autant s'imposer alors qu'une seule personne tient les saisies aujourd'hui.

### Modifié
- **« Remplacer tout » redevient le choix par défaut** de la fenêtre d'import (bouton primaire,
  placé en premier). C'est le geste que l'équipe connaît et le comportement correct tant qu'une
  seule personne saisit. « Fusionner » passe en action secondaire, disponible sans être
  proposée d'office.
- La note de version 3.16.0 (jamais diffusée, l'outil n'ayant pas été déployé) est corrigée en
  conséquence : elle présentait la fusion comme le choix recommandé.

### Ajouté
- **Explication au premier import** : un bloc dans la fenêtre d'import détaille ce que fait
  chaque option, le cas d'usage de chacune, et ce qui se passe quand l'outil ne peut pas
  trancher. Case **« Ne plus afficher cette explication »** (clé `spk_fusion_explication_masquee`,
  locale au poste comme celle des nouveautés) ; une fois cochée, le bloc se replie derrière un
  lien « Comment choisir ? » qui le redéploie — l'explication n'est jamais perdue, seulement
  rangée. Le choix lui-même n'est jamais masqué.

## [3.16.0] — 2026-09-05

Cinq chantiers issus d'une revue des marges d'amélioration réelles. La performance n'en fait
pas partie : l'historique et la sauvegarde dossier sont déjà throttlés à 5 min, la synthèse et
le backlog ne se recalculent que s'ils sont affichés, la saisie écrit la valeur sans
reconstruire l'écran. Le vrai point faible était le modèle d'échange de fichiers.

### Ajouté — import fusionnant (le chantier structurant)
`importData()` remplaçait tout l'arbre. À trois sur le même suivi, ça impose de travailler en
série : deux personnes saisissant en parallèle sur deux OP différents, le fichier importé en
dernier écrasait le travail de l'autre. Le compteur de révision prévenait, il n'empêchait rien.

- Nouveau champ `modifieLe` (ISO) par essai, posé à chaque écriture de champ d'essai ou de
  prélèvement, à la création, et à l'ajout/suppression de prélèvements, photos ou relevés
  Marposs (`toucherEssai()`).
- `fusionnerLignes()` — règle annoncée à l'utilisateur avant validation :
  - **structure** (lignes, références, OP, scénarios, outils, logements, conditions de coupe,
    options) : ce qui existe localement est conservé, ce qui n'existe que dans le fichier reçu
    est ajouté. Une fusion n'écrase jamais un réglage local.
  - **essais** : niveau d'arbitrage. Un essai présent des deux côtés est remplacé **en bloc**
    par la version au `modifieLe` le plus récent. Jamais champ par champ — deux moitiés
    d'essais recollées produiraient une mesure qui n'a jamais existé.
  - **conflit** (dates identiques, ou absentes d'un côté) : la version locale est conservée et
    listée nommément. Les fichiers antérieurs à cette version n'ont pas d'horodatage : leurs
    essais divergents remontent donc en conflit tant que chacun n'a pas ré-exporté une fois.
    C'est volontaire — mieux vaut signaler que deviner.
- Panneau de choix `#importPanel` (Fusionner / Remplacer tout), chaque option accompagnée de
  sa conséquence écrite, puis rapport de fusion : ajoutés, mis à jour, conservés, conflits.
- Une fusion incrémente la révision (`max + 1`) et repasse le fichier en « non exporté » : le
  résultat n'existe encore sur aucun autre poste.

### Ajouté — prévision de sortie de tolérance
`previsionUsure()` : régression linéaire des prélèvements (n° de pièce → cote), extrapolée
jusqu'à la tolérance, affichée en pastille à côté de la progression du logement. Rouge si la
sortie est prévue avant la charnière visée. Garde-fous : ≥ 4 points et ≥ 3 n° de pièce
distincts, pente positive, R² ≥ 0,35, incertitude à ± 2 erreurs-types toujours affichée. En
dessous : « tendance stable », « tendance non lisible » ou « déjà hors tol. » — jamais un
chiffre non défendable.

### Ajouté — dispersion par équipe
Les champs `equipe` et `redigePar` ne servaient qu'à tracer. Croisés avec la conformité des
prélèvements, ils donnent un tableau équipe × scénario du taux hors tolérance dans la vue de
synthèse. Badge « écart » au-delà de 5 points au-dessus de la moyenne des autres équipes, à
partir de 10 prélèvements évalués ; en dessous, la taille d'échantillon est affichée (n=…).
Le bloc n'apparaît qu'à partir de 2 équipes renseignées.

### Ajouté — mode consultation
Bouton cadenas : `body.locked` neutralise la saisie (champs en lecture seule, boutons d'action
masqués) sans rien cacher de l'information. L'outil tourne sur un écran partagé en tactile où
tout était éditable en permanence. Le mode atelier reste saisissable — on y entre
volontairement, en plein écran. État local au poste (`localStorage`), jamais exporté,
ré-appliqué après chaque rendu.

### Modifié
- Logo ré-encodé de 1796 px à 600 px de large (affiché en 52 px, ~14 mm à 300 dpi en
  impression) : 118 ko → 37 ko en base64. Fichier total 750 → 669 ko.

### Tests
16 cas ajoutés à `runTests()` (prévision d'usure : extrapolation, seuil de points, cote
stable, déjà hors tolérance ; fusion : reçu plus récent, local plus récent, conflit sans date,
fichiers identiques, essai ajouté, structure ajoutée sans écrasement). **65/65 au vert.**

## [3.15.0] — 2026-09-04

Refonte visuelle « blocs pleins » : contraste et lisibilité. Aucun changement de structure de
données, de calcul ni de format de fichier — les `.json` existants se rechargent à l'identique.

### Constat de départ
Mesure des contrastes de l'interface existante, plutôt qu'un jugement à l'œil :

| élément | avant | après | seuil AA |
|---|---|---|---|
| libellés (`--ink-faint`, #888 → #5a6470) | **3,5:1** | **6,0:1** | 4,5:1 |
| texte secondaire (`--ink-soft`, #555 → #454e59) | 7,5:1 | 8,4:1 | 4,5:1 |
| texte principal (`--ink`, #1a1a1a → #12161b) | 17,4:1 | 18,2:1 | 4,5:1 |
| bordures (`--border`, #e5e5e5 → #ccd1d8) | **1,3:1** | 1,5:1, ombre floue supprimée | 3:1 (non-textuel) |
| bleu SPK (#1b5ea6 → #0d47a1) | 6,6:1 | 8,6:1 | 4,5:1 |
| rouge (#e2001a → #c50018) | 4,6:1 | 6,2:1 | 4,5:1 |

Sur les aplats : blanc sur bleu 8,6:1, blanc sur vert 7,1:1, gain/perte éclaircis 5,5 et 5,1:1.
La bordure reste sous 3:1 par choix — elle ne porte aucune information à elle seule, elle
délimite ; ce sont l'ombre floue et le manque d'écart de fond qui la rendaient inopérante.

Le point noir n'était pas la palette mais les libellés : l'outil est fait presque entièrement
de petits libellés mono en majuscules (9,5 à 12 px), tous sous le seuil AA. Les bordures
`#e5e5e5`, noyées dans une ombre floue large, ne séparaient rien non plus.

### Modifié
- **Palette recalibrée** — `--ink` #12161b, `--ink-soft` #454e59, `--ink-faint` #5a6470,
  `--border` #ccd1d8, bleu #0d47a1, vert #12653a, ambre #8a4300, rouge #c50018.
- **Hiérarchie par aplats** — la rangée de chiffres clés d'un scénario (`.scenario-foot`), les
  KPI du tableau de bord et le bandeau de production annuelle passent sur fond de couleur
  pleine, chiffres en blanc. La cellule de validation part en vert : c'est le seul indicateur
  d'avancement de campagne, il ne se confond plus avec les coûts.
- **Bandeau de tête** en aplat noir, logo SPK posé sur une plaque blanche (le PNG a une encre
  sombre, il disparaissait sur fond noir).
- **Ombres** — `--shadow-card` réduit à un filet de 1 px : sur fond clair, un halo large et pâle
  ne sépare rien, il brouille l'arête de la carte. La profondeur vient désormais de la bordure.
- **Typographie** — Manrope (titres, gros chiffres) et Public Sans (texte courant, UI)
  remplacent Archivo et Open Sans, embarquées en base64 comme les précédentes (+66 ko, aucun
  appel réseau, fonctionnement hors ligne préservé). Public Sans est dessinée pour les petites
  tailles à l'écran, là où Open Sans se brouillait sous 12 px. IBM Plex Mono reste sur les
  chiffres.
- **Mode sombre** refait avec la même logique au lieu d'une inversion approximative : fond
  #0f1317, surfaces #181d22, texte #f1f4f7, accents remontés en tons clairs. Nouveau token
  `--on-accent` (encre posée sur un badge plein) : blanc en clair, sombre en mode nuit — les
  badges vert/rouge/ambre y étaient auparavant en texte blanc sur fond clair.
- **PDF et rapport client** alignés sur la même palette.

### Impression
- Les aplats pleins restent à l'écran : en `@media print`, les tokens `--fill*` basculent sur
  fond blanc (chiffres en bleu, cellule de validation en blanc, filets de séparation gris).
  Un tirage papier de plusieurs scénarios aurait sinon consommé beaucoup de toner pour rien.
  Comme les couleurs posées en style inline par le JS (gain/perte annuels, avertissements de
  cycle) passent par ces mêmes tokens, elles suivent automatiquement.

## [3.14.1] — 2026-09-04

Derniers constats cosmétiques de la revue Hermes.

### Corrigé
- `migrationTolerance` était une variable globale mutable jamais réinitialisée ; rendue
  locale à `loadAll()`.
- Champs numériques d'Options : chaque frappe déclenchait une sauvegarde + un rendu
  complets — léger debounce (150 ms) ajouté sur la saisie continue, `change` (blur/Entrée)
  reste instantané.
- Aucun signal quand la permission du dossier photos est révoquée en cours de session
  (paramètres du navigateur) — détectée à la prochaine lecture de photo, le statut
  « dossier non connecté » s'affiche automatiquement.
- Badges gris (`—`, compteurs) trop peu contrastés en éclairage d'atelier variable —
  couleur de texte plus soutenue.
- Badge « Charnière seule » raccourci en « 🔓 Charnière » avec info-bulle, prenait trop de
  place dans le tableau des prélèvements.
- Lightbox d'image : ajout d'un rappel « Cliquer ou Échap pour fermer », visible 2,5 s puis
  estompé (respecte `prefers-reduced-motion`).
- Menu **•••** : Échap ne le fermait pas (seul un clic à l'extérieur le faisait).
- Messages du module « Détailler le temps de cycle par logement » : couleurs factorisées
  en classes CSS sémantiques (`.cycle-detail-ok` / `.cycle-detail-ko`) plutôt qu'en style
  inline.

### Non retenu
- Pagination de la vue de synthèse au-delà de N scénarios (3.9) — Hermes notait lui-même
  que c'est à vérifier « en charge réelle » ; pas de cas concret aujourd'hui pour
  dimensionner correctement un seuil, laissé de côté pour éviter d'ajouter de la
  complexité sans bénéfice mesuré.
- `prompt()` natif pour les saisies rapides (2.11) — Hermes concluait lui-même qu'aucun
  changement n'était nécessaire en l'état.

## [3.14.0] — 2026-09-03

Suite de la revue de code externe (Hermes) : constats de cohérence et d'UI/UX restants.

### Corrigé — confidentialité (le plus important de ce lot)
- **Les données de démarrage étaient des données réelles.** `defaultScenarios` /
  `defaultLignes` (utilisés au tout premier lancement et après « Réinitialiser ») reprenaient
  exactement les références plaquette, numéros d'outil et mesures d'un export réel — donc
  versionnées sur GitHub et déployées sur l'URL publique Surge à chaque mise à jour, en
  contradiction directe avec la politique de confidentialité du README (« les données
  d'essais réelles ne sont jamais versionnées ici »). Remplacées par un jeu de données
  entièrement fictif, préfixé « [Exemple] » pour qu'il ne puisse plus être confondu avec un
  vrai projet.

### Corrigé — cohérence
- **Marge de charnière (0,5 pièce) codée en dur** — exposée en réglage `Options` :
  « Marge avant d'afficher un écart de charnière (pièces) », toujours visible, par défaut
  0,5.
- **Facteur de charnière au seuil de bascule** — formulation clarifiée : « Multiplier vos
  charnières par ×X pour revenir à l'équilibre » au lieu d'une simple valeur.
- **Champs de traçabilité (v3.11) sans valeur par défaut** — `redigePar`, `dateFin`,
  `heureFin`, `programme`, `programmeGauche`, `programmeDroit` sur un essai, et `legende` /
  `crop` / `annotations` sur une photo, étaient `undefined` plutôt que vides sur un JSON
  antérieur à ces versions. Ajoutés à la normalisation des essais/photos.

### Corrigé — UI/UX
- **Vocabulaire « Référence » à trois sens** — le badge de scénario « ★ Référence »
  (comparaison) était visible juste à côté de l'onglet « Référence disque » (la pièce) :
  renommé « ★ Scénario réf. », avec info-bulle.
- **Formule du coût machine non explicitée** — la case « Intégrer le temps machine au coût
  pièce » affiche maintenant la formule littérale : coût machine/pièce = coût horaire (€/h) ×
  temps de cycle (s) / 3 600.
- **Placeholder « Nom(s) » trop vague sur « Rédigé par »** — précise maintenant qu'il s'agit
  du rédacteur du rapport (pas forcément l'opérateur machine), et suggère le nom d'auteur
  déjà enregistré dans l'outil.
- **Éditeur d'annotation photo, fermeture sans confirmation** — Échap ou un clic en dehors du
  panneau perdait silencieusement le rognage/les formes/la légende non enregistrés ;
  confirmation ajoutée, uniquement s'il y a réellement quelque chose de non enregistré à
  perdre.
- **Éditeur d'annotation photo, cibles tactiles trop petites** — palette de couleurs et
  boutons d'outils agrandis sur écran tactile (`pointer: coarse`), comme le reste de l'outil.
- **Statuts « Validé » et « En série » trop proches visuellement** — les deux étaient en
  vert ; « En série » passe au bleu (déjà utilisé ailleurs pour ce même statut), pour
  distinguer d'un coup d'œil « essai confirmé » et « tourne en production ».
- **Message harmonisé** entre le rappel permanent d'Options et le statut par scénario du
  module « Détailler le temps de cycle par logement », qui pouvaient légèrement diverger
  dans leur formulation.

## [3.13.0] — 2026-09-03

Suite à une revue de code externe (Hermes) du fichier dans son ensemble — cohérence,
robustesse, UI/UX. 2 constats bloquants et 7 gênants de robustesse corrigés ici ; les
constats de cohérence et d'UI/UX restants sont notés pour un prochain lot.

### Corrigé (bloquants)
- **Temps de cycle de la baseline non éditable en pratique** — `recomputeCycles()` force
  `cycle = 100` sur le scénario de référence à chaque chargement (par construction : c'est
  le point zéro de l'indice), mais le champ restait affiché comme un `<input>` éditable.
  Une valeur saisie par erreur (constaté sur un export réel : `54,4` au lieu de `100`)
  disparaissait silencieusement au rechargement suivant. Le champ est maintenant en
  lecture seule sur la baseline, avec une info-bulle expliquant pourquoi.
- **Éditeur d'annotation photo : sauvegarde silencieusement bloquée** — si le stockage
  navigateur est plein au moment d'enregistrer une annotation, l'annotation reste
  correcte en mémoire pour la session mais n'est plus persistée ; rien ne le signalait.
  Un message prévient désormais l'utilisateur et l'invite à exporter le suivi.

### Corrigé (robustesse)
- **Fuite mémoire sur les photos** — les URLs temporaires (`ObjectURL`) créées pour
  afficher une miniature, ouvrir l'éditeur d'annotation ou la lightbox n'étaient jamais
  libérées. Révoquées maintenant dès que l'image correspondante est décodée.
- **Compression d'image à l'ajout d'une photo** — passait par un data URL base64
  intermédiaire (pic mémoire ~1,3× la taille du fichier, sensible sur mobile/mauvais
  réseau) ; utilise directement un `ObjectURL`.
- **Migration d'un ancien fichier de suivi non persistée** — la conversion vers le format
  Ligne/Référence/OP n'était sauvegardée qu'à la première saisie ultérieure ; elle l'est
  désormais immédiatement, sans attendre une action de l'utilisateur.
- **Éditeur d'annotation, touche Suppr** — promise dans le message d'aide pour effacer la
  forme sélectionnée, mais jamais câblée. Fonctionne maintenant (Suppr ou Retour arrière).
- **Éditeur d'annotation, bouton « Valider le rognage »** — restait actif même sans zone
  tracée, sans retour visible. Grisé tant qu'aucune zone valide n'est en cours, avec une
  info-bulle explicative.
- **Avertissement manquant si les Vc/f de la référence sont vides** — dans ce cas,
  l'indice de cycle des autres scénarios n'est plus recalculé automatiquement lors d'un
  changement de conditions de coupe, sans que rien ne le signale. Un message ambré
  l'indique désormais sous le temps de cycle des scénarios concernés.

### Non retenu de la revue
- Le constat sur `writeBackupToFolder()` (2.4) supposait qu'un échec de sauvegarde du
  dossier local pouvait faire croire à un échec de `localStorage`. Vérifié : la fonction
  encapsule déjà sa propre gestion d'erreur silencieuse et ne peut pas remonter jusqu'au
  `catch` de `saveData()` — le scénario décrit n'est pas reproductible en l'état.

## [3.12.0] — 2026-09-03

### Ajouté
- **Éditeur d'annotation de photo** (bouton ✎ sur chaque miniature, bloc Photos d'un
  essai) : rognage, flèches droites, flèches courbes (avec poignée de courbure
  ajustable), rectangles et ellipses de sélection, texte flottant, palette de 7
  couleurs + sélecteur personnalisé. Sélection/déplacement/suppression des formes,
  annuler la dernière forme.
  - Rognage et formes sont stockés en coordonnées vectorielles (fractions de l'image
    d'origine), jamais appliqués aux pixels du fichier — non destructif, ré-éditable
    à volonté, JSON toujours léger.
  - Cliquer sur une miniature ouvre désormais un aperçu plein écran recomposé
    (rognage + annotations), au lieu de la photo brute.

## [3.11.0] — 2026-09-03

Champs manquants identifiés en comparant un rapport d'essai papier réel (Matis) au modèle
de données de l'outil : rédaction, fin d'essai, programme CNC, correcteur, type d'outil,
légende de photo.

### Ajouté
- **Champs par essai** : rédigé par, fin d'essai (date + heure — en plus de la date de
  début déjà présente), nom du programme CNC (deux champs Gauche/Droit sur EMAG 1, un
  champ unique sinon). Repris dans le rapport d'essai généré.
- **Champs par outil** : correcteur (n° de jauge/offset machine), type d'outil (description
  libre, ex. « Foret carbure monobloc à goujure droite »). Repris dans le rapport d'essai
  et le rapport de validation.
- **Légende par photo d'essai** (ex. « Usure du foret après 4212 pièces (cumul) »).

## [3.10.0] — 2026-09-02

### Ajouté
- **Module « Détailler le temps de cycle par logement »** (Options → module de calcul) :
  au lieu d'un indice base 100 unique pour tout le scénario, chaque logement (bol, piste...)
  peut recevoir un temps de coupe et un temps de déplacement mesurés machine. Corrige
  l'incohérence de l'indice global sur les scénarios mixtes (un seul logement change de
  plaquette) — voir la discussion du 2026-09-02 : un ratio unique appliqué à tout le cycle
  coupant mélange deux réalités différentes dès qu'un seul côté de l'outil change.
  - Deux colonnes ajoutées à « Composition du scénario » quand le module est actif :
    Temps coupe (s) / Temps déplacement (s), par logement.
  - Le calcul détaillé ne remplace l'indice base 100 que si **tous** les logements du
    scénario sont renseignés ; sinon retombée automatique et silencieuse sur l'indice,
    signalée par un statut explicite sous le tableau (✓ complet / ⚠ incomplet, X/Y).
  - Message permanent dans Options prévenant que ces temps sont un relevé terrain réel,
    pas une estimation, et invitant à en discuter avant d'activer le module sur une
    référence.
- **Fiche outil (PDF ou image) par OP**, dans Options : illustre les n° d'outils et
  trajectoires par logement, pour aider à la saisie des temps ci-dessus. Ouverture en
  plein écran (image) ou nouvel onglet (PDF), retrait possible. Stockée avec l'OP,
  voyage donc avec l'export/import JSON.

## [3.9.5] — 2026-09-02

### Corrigé
- **Régression critique introduite en 3.9.1** : la lightbox d'agrandissement d'image
  (`.img-lightbox`) déclarait `display:flex` dans sa règle CSS de base, ce qui court-circuite
  l'attribut HTML `hidden` — une règle d'auteur avec `display` prime toujours sur le style
  agent-utilisateur par défaut `[hidden]{display:none}`, quel que soit l'ordre dans la feuille
  de style. Résultat : le voile plein écran (fond sombre à 85 % d'opacité) restait affiché en
  permanence dès le chargement de la page, rendant l'outil quasi illisible. Ajout de la règle
  `.img-lightbox[hidden]{display:none;}`, sur le modèle déjà suivi ailleurs dans le fichier
  (`.toolbar-more[hidden]`, `.atelier[hidden]`).

## [3.9.4] — 2026-09-02

### Ajouté
- **Rappel permanent dans Options**, sous « Intégrer le temps machine au coût pièce » :
  explique que le temps de cycle ne pèse dans le gain annuel que si les quatre conditions
  sont réunies — « Afficher le temps de cycle en secondes » ET « Intégrer le temps machine
  au coût pièce » cochés, coût horaire de la ligne renseigné, temps de cycle réel de la
  référence renseigné. Complète l'avertissement conditionnel ajouté en 3.9.3 (celui-ci
  n'apparaît qu'une fois le cycle déjà modifié).

## [3.9.3] — 2026-09-02

### Changé
- **Étiquette du champ « Temps de cycle »** — précise désormais « indice base 100 » pour
  ne plus le confondre avec la ligne de temps réel en secondes affichée en dessous
  (module « Afficher le temps de cycle en secondes »).

### Ajouté
- **Avertissement sous « Gain annuel »** quand le temps de cycle d'un scénario diffère de
  la référence sans que le module « Intégrer le temps machine au coût pièce » soit activé :
  le gain affiché ignore alors volontairement cet écart. Sans ce message, modifier le cycle
  sans effet sur le gain pouvait passer pour un bug de calcul.

## [3.9.2] — 2026-09-02

### Ajouté
- **Agrandissement plein écran des captures jointes à une suggestion** (menu `•••` →
  **Suggestions**) — un clic sur la miniature l'affiche en grand sur fond sombre (clic ou
  Échap pour refermer). Les captures d'écran collées par Matis/Arthur étaient jusque-là
  cantonnées à 220×160 px et illisibles.
- **Rappel dans la fenêtre « Nouveautés »** : quand une évolution correspond à une
  suggestion notée par ailleurs, un message invite à repasser son statut sur **Traité**
  dans le backlog — sans ça, les suggestions déjà traitées restaient marquées « Nouveau ».

## [3.9.1] — 2026-09-02

### Corrigé
- **Tuile « Production annuelle » chevauchant le tableau de composition** — quand le volume
  annuel était renseigné pour une référence, la tuile flottante s'imposait à côté du tableau
  « Composition du scénario » au lieu de passer au-dessus, ce qui écrasait ses colonnes
  (référence plaquette notamment) et rendait le contenu illisible. Le tableau se place
  désormais toujours sous la tuile, quelle que soit la largeur d'écran.

## [3.9.0] — 2026-09-02

Trois critères de validation de la durée de vie, au lieu d'un seul.

### Ajouté
- **Usure visuelle de la plaquette** — statut par prélèvement (OK / usure limite / à changer),
  saisi dans le tableau de l'essai comme en mode atelier. « À changer » rend le prélèvement
  non conforme même si la cote mesurée est dans la tolérance : un outil visiblement usé n'est
  pas rattrapé par une mesure encore bonne.
- **2e critère de tolérance, optionnel par scénario** (bloc « Essais ») — typiquement un état
  de surface (Ra/Rz/Rt) en plus de la tolérance dimensionnelle déjà suivie (battement,
  parallélisme, diamètre...). Les deux doivent être respectés pour qu'un prélèvement soit
  conforme. Une case vide sur le 2e critère ne fait jamais échouer un prélèvement par ailleurs
  bon — pas de reclassement rétroactif des essais existants.
- Le motif « hors tolérance » affiché sur les essais est désormais précis (cote hors tolérance,
  2e critère hors tolérance, ou usure) au lieu d'un seul libellé générique.

### Changé
- Table de prélèvements, mode atelier, rapports de validation et d'essai (HTML autonomes),
  export CSV : tous reprennent les deux nouveaux critères.

## [3.8.0] — 2026-09-02

L'outil annonce lui-même ses évolutions, et le menu d'aide rattrape les fonctionnalités
ajoutées depuis la v3.4.

### Ajouté
- **Fenêtre « Nouveautés »**, ouverte automatiquement quand la version affichée diffère de
  la dernière vue sur ce poste. Objectif : ne plus avoir à envoyer un e-mail à chaque mise
  à jour. Fermer la fenêtre vaut « lu » — elle ne revient qu'à la version suivante.
  Reste consultable à tout moment via le menu `•••` → **Nouveautés**.
  Une case « ne plus afficher » est proposée en secours ; la cocher revient à ne plus être
  prévenu des évolutions suivantes, d'où le choix de ne pas en faire le fonctionnement
  normal. Aucune version enregistrée = la fenêtre s'affiche, ce qui garantit que le premier
  déploiement de la fonction atteint bien tout le monde.
- Le contenu est maintenu dans la constante `NOUVEAUTES`, en tête du bloc correspondant :
  **3 à 5 points par version, lisibles par quelqu'un qui n'a pas suivi le développement**.
  Le CHANGELOG reste trop technique pour cet usage, les deux ne se remplacent pas.

### Changé
- **Menu « Comment ça marche » complété.** Cinq sections nouvelles : coût complet et ses
  modules d'Options (dont la part réellement coupante du cycle), seuil de bascule, charnière
  visée face à la charnière atteinte, statuts de scénario, tableau de bord. La section
  « Méthode de calcul » précise désormais que le coût plaquette seul est le comportement par
  défaut, pas la vérité complète.
- « Bon à savoir » mentionne les essais repliés en tuiles, le scénario ouvert placé en tête
  de liste avec son numéro stable, et le rôle du graphique de tendance — montrer la
  répétabilité entre essais, pas détailler un essai isolé.

## [3.7.0] — 2026-09-02

Retour à l'habillage d'origine et réorganisation de l'écran de travail autour du scénario
ouvert. Les évolutions fonctionnelles des versions 3.1 à 3.6 sont toutes conservées.

### Retiré
- **La refonte visuelle v3.0/v4.0 et son toggle de comparaison.** Le rail sombre, l'en-tête
  en carte et le verdict retravaillé sont supprimés : retour au visuel v2.5. Avec eux
  partent le bouton de bascule, son script d'amorçage et les deux blocs CSS conditionnés —
  environ 16 Ko de code mort en moins.

### Changé
- **Tuiles de scénario réorganisées.** Le scénario ouvert passe en tête de liste, sur toute
  la largeur, légèrement teinté en bleu, avec ses chiffres étalés sur une rangée. Les autres
  restent en dessous, en format condensé (nom, statut, coût/pièce, gain annuel).
  La tuile ouverte est sortie de la grille : quand elle la traversait, celle-ci créait autant
  de colonnes qu'elle pouvait en tenir et écrasait les autres tuiles à 218 px de large.
- **Numéro et couleur de statut sur chaque tuile.** Le numéro est celui de la création : il
  ne bouge pas quand l'ordre d'affichage change, pour qu'on puisse dire « regarde le 3 ». Un
  filet vertical donne le statut sans avoir à lire — gris à l'étude, ambre en essai, vert
  validé, bleu en série, rouge abandonné.
- **La composition du scénario remonte** juste après les chiffres clés, et s'affiche
  **dépliée par défaut** : c'est la fiche d'identité du scénario (outils, logements,
  plaquettes, pièces détachées, conditions de coupe). Elle reste repliable une fois la
  campagne lancée, et ce choix survit aux re-rendus.
  Nouvel ordre : tuiles → verdict → chiffres clés → composition → graphique → essais → rebut.
- **Production annuelle en évidence**, en gros et en bleu, en haut à droite de la composition
  dès que le module Volume annuel est actif. C'est le multiplicateur de tous les autres
  chiffres, il ne devait pas se chercher.

### Corrigé
- **Séparateur de milliers invisible.** Le français sépare les milliers par U+202F (espace
  fine insécable), et Archivo ne dessine pas ce caractère : « 200 000 » s'affichait quasi
  collé, l'espace tombant à 1,6 px au lieu de 9,6. Tous les nombres à quatre chiffres et plus
  étaient concernés. Les espaces fines sont désormais ramenées à l'espace insécable ordinaire
  U+00A0, présente dans toutes les polices — largeur correcte, et les nombres ne se coupent
  toujours pas en fin de ligne.

## [3.6.0] — 2026-09-02

Fiabilisation : plus aucun appel réseau, et le moteur économique est désormais couvert par
des tests. Rien ne change à l'usage.

### Corrigé
- **Le rapport d'essai exporté n'appelle plus Google Fonts.** Son pied de page affirme
  « Document 100 % local, aucune donnée transmise » alors qu'il chargeait trois polices
  depuis Google à chaque ouverture — contradiction gênante pour un document envoyé à
  Stellantis, et requête susceptible d'être bloquée par le proxy du site. Les piles de
  polices du rapport retombent sur Arial / Consolas, présentes partout.

### Ajouté
- **49 tests du moteur économique**, embarqués dans le fichier et inertes par défaut : ils ne
  s'exécutent qu'en ouvrant l'outil avec `#tests` à la fin de l'adresse, ou en tapant
  `runTests()` dans la console. Ils travaillent sur des données fabriquées et restaurent
  l'état réel ensuite — aucune sauvegarde n'est déclenchée, les données de travail ne sont
  jamais touchées.
  Couverture : `posCost`, `pieceCost`, `scenarioCost`, `recomputeCycles`, `cycleSecondes`
  (formule part coupante, cas 0 / 50 / 100 %), `coutMachinePiece`, `coutRebutPiece`,
  `coutPiecesDetachees`, `coutsDetail` (propagation des `null`, drapeau `multiPoste`),
  `charniereReelle` (borne inférieure, sortie de tolérance, échec au premier prélèvement),
  `ecartsCharniere`, `seuilBascule`, `bilanAnnuel`, `fmtEuroCourt`.
  Vérifié en remettant l'ancienne formule de cycle fausse : 5 tests tombent, dont ceux de
  `coutMachinePiece`, `coutsDetail` et `bilanAnnuel` — la cascade est bien détectée.

### Changé
- **Polices embarquées en base64, plus aucune dépendance réseau.** L'outil s'ouvre à
  l'identique hors ligne, depuis une clé USB, ou derrière un proxy d'usine. Fin du blocage
  de rendu pendant le délai d'attente réseau quand le poste atelier n'a pas Internet.
  Coût : le fichier passe de 479 à 600 Ko.
  Deux optimisations pour en arriver là plutôt qu'aux 510 Ko d'un embarquement naïf :
  Archivo et Open Sans sont des **polices variables** — Google sert le même fichier pour
  chaque graisse, les embarquer une par graisse aurait dupliqué 200 Ko à l'identique ; une
  seule face couvre désormais toute la plage (`font-weight: 600 800` et `300 700`). Et
  chaque police est **sous-ensemblée** au latin complet plus les symboles de l'interface
  (≤ ★ ✓ → κ €). Un caractère hors de ce jeu retombe sur la pile système déclarée derrière,
  sans casser la mise en page.

## [3.5.0] — 2026-09-01

Coût complet et pilotage du portefeuille d'optimisations. L'outil ne comparait que le prix
des plaquettes : un scénario deux fois plus lent mais moins cher en outil ressortait gagnant
alors qu'il pouvait être largement perdant. Tous les modules ci-dessous sont **désactivés par
défaut** — rien ne change tant qu'on ne les active pas dans Options, et une fois activés ils
prennent leur place de façon permanente.

### Ajouté — chaîne économique
- **Temps machine dans le coût pièce.** Le coût horaire de la ligne (saisi via l'icône ⚙ de
  l'onglet de ligne, existant depuis la v3.2) est enfin utilisé : il convertit l'écart de temps
  de cycle en euros. Sur les données OP10 actuelles, la céramique intégrale passe de « −93,4 % »
  à **+25 % de coût réel**, soit une perte de l'ordre de 37 k€/an à 200 000 disques.
- **Part réellement coupante du cycle (%).** L'indice de cycle vaut `100 × (Vc·f réf)/(Vc·f)` :
  c'est un indice de *temps coupant*, pas de cycle complet. L'appliquer au cycle entier
  surestimait la pénalité, puisque chargement, approche et retrait ne bougent pas avec Vc/f.
  On ne fait donc varier que la part déclarée comme coupante.
- **Pièces détachées par porte-outil** — cales, vis, corps d'outil, brides, chacune amortie sur
  sa propre charnière de remplacement et ajoutée au coût pièce.
- **Volume annuel de production**, réglé par référence disque : convertit chaque écart en €/an
  et en heures machine/an, et affiche la **consommation annuelle de plaquettes** par logement.
- **Décomposition du coût** — barre empilée + légende sous le chiffre de tête (plaquettes /
  pièces détachées / temps machine / rebut). Un chiffre agrégé seul n'est pas défendable.
- **Seuil de bascule** — « X s de cycle maximum pour rester gagnant », et le facteur à appliquer
  aux charnières pour revenir à l'équilibre. Quand le temps machine dépasse à lui seul la
  référence entière, l'outil le dit explicitement : aucune durée de vie ne compensera.

### Ajouté — suivi et pilotage
- **Charnière réellement atteinte**, calculée à partir des essais : dernier prélèvement conforme
  avant sortie de tolérance, moyenné sur les essais. Affichée sous la charnière visée dans le
  tableau plaquettes. Tant qu'aucun essai n'est sorti de tolérance, la valeur est présentée
  comme une borne inférieure (`≥ 150`) — les essais s'arrêtent à la cible, on ne sait rien
  au-delà. Dès qu'un essai lâche avant la cible, un encart signale l'écart et recalcule le coût
  réel correspondant.
- **Statut de vie d'un scénario** : à l'étude / en essai / validé / en série / abandonné, avec
  motif obligatoire à l'abandon et date de décision automatique. « Validé » et « en série » ne
  se confondent plus, et une impasse documentée évite qu'on la reparcoure deux ans plus tard.
- **Tableau de bord multi-lignes** (menu `•••`) : toutes les lignes, références et OP du fichier
  dans une seule vue — avancement des essais, coût pièce, écart, gain annuel, et en tête le
  cumul du gain acquis (scénarios en série) vs à déployer (validés pas encore passés en série).

### Changé
- Dès que plusieurs postes de coût sont actifs, **le coût total devient le chiffre de tête**
  partout : verdict, pied de scénario, liste des scénarios dans le rail, vue de synthèse et
  rapport de validation. Le coût plaquette reste affiché, en sous-ligne. Objectif : que le rail
  n'annonce jamais −46 % pendant que la fiche ouverte affiche +33 %.
- Le **rapport de validation** envoyé au client reprend le coût complet, la répartition
  plaquettes / temps machine et le gain annuel — c'est le document qui engage, il ne pouvait pas
  continuer à ne chiffrer que l'outil.
- La vue de synthèse ajoute une ligne « statut du scénario » et une ligne « gain annuel ».
- Le pied de scénario passe en grille auto-adaptative : il accueille le nombre de cellules
  correspondant aux modules actifs, sans mise en page figée à 4 ou 5 colonnes.

## [3.4.0] — 2026-08-30

Rapport par essai + message de divergence explicite.

### Ajouté
- **Rapport de l'essai** : bouton dans chaque essai qui génère un rapport HTML autonome
  dédié à cet essai — interlocuteurs (site, contacts Stellantis et CeramTec), but de
  l'essai, plaquettes utilisées (référence, Vc, f, charnière), tableau des prélèvements
  avec statut, observations. Mise en page reprenant les tokens du design system SPK
  (Archivo/IBM Plex Mono, bleu/rouge de la charte, logo).
- **But de l'essai** : nouveau champ libre par essai (bandeau bleu, à côté des
  observations), repris dans le rapport ci-dessus.
- La référence plaquette est désormais figée dans l'instantané de l'essai à sa création
  (elle ne l'était pas avant, seuls Vc/f/charnière l'étaient) — nécessaire pour que le
  rapport reste exact même si la référence change plus tard dans le scénario. Pour les
  essais déjà existants qui n'ont pas cette valeur figée, le rapport retombe sur la
  référence actuelle du scénario (meilleur effort).

### Changé
- **Message « le scénario a été modifié depuis »** : disait qu'un écart existait sans dire
  lequel. Indique maintenant précisément quoi (ex. « T513.1 · Piste — Vc 900→950, f
  0.5→0.45 ») avant de proposer d'aligner l'essai sur le scénario.

## [3.3.0] — 2026-08-29

Toggle de comparaison graphique v2.5 / v3.2 — **temporaire**, le temps de recueillir l'avis
de Matis (Stellantis) sur la refonte avant de basculer `main` dessus.

### Ajouté
- Un bouton flottant en bas à droite ("🎨 Voir l'ancien design" / "🎨 Voir le nouveau design")
  bascule entre l'habillage v2.5.0 (en-tête classique, pas de rail) et la refonte v3.0+
  (rail sombre, en-tête en carte, verdict retravaillé). Le choix est mémorisé
  (`localStorage`) et survit à la fermeture du fichier.
- Techniquement additif comme la refonte elle-même : les deux blocs CSS `@media screen`
  de la refonte sont conditionnés à `html:not([data-layout="classic"])` (CSS nesting), et
  le script qui construit le rail s'arrête tôt si le mode classique est actif. Rien n'a été
  dupliqué ni retiré de l'ancien CSS.
- Les évolutions fonctionnelles apportées depuis (essais en tuiles, icônes aide/légende,
  menu ligne) restent actives dans les deux habillages — seul l'agencement visuel change.

### À faire une fois le choix arbitré
- Retirer le bouton, le script de bootstrap en tête de fichier, et les deux conditions
  `html:not([data-layout="classic"])` (en gardant leur contenu tel quel si v3.2 est retenu ;
  en supprimant les deux blocs `@media screen` de la refonte si l'ancien design est retenu).

## [3.2.0] — 2026-08-29

Essais en tuiles + informations de ligne — deux ajouts après retour terrain sur la v3.1 :
l'écran d'un scénario affichait tous ses essais entièrement dépliés (tableau, graphique
Marposs, photos) en permanence, ce qui devenait confus dès qu'une campagne comptait
plusieurs essais.

### Ajouté
- **Informations de ligne** : une icône ⚙ sur l'onglet de ligne actif (à côté de ✎ renommer)
  ouvre un panneau avec coût horaire (€/h), observations libres, et dernière maintenance
  (date + type d'intervention en texte libre). Champs préparatoires — pas encore intégrés
  au calcul du coût/pièce.
- Les deux paragraphes "Sauvegarde" et "Méthode de calcul", auparavant fixes en bas de page,
  sont maintenant deux sections du panneau "Comment ça marche" (même icône ⓘ).

### Changé
- **Essais en tuiles** : chaque essai est replié par défaut (titre, date, badge de statut
  coloré selon l'état — conforme / non conforme / en cours). Cliquer la tuile déplie les
  détails (conditions de coupe, tableau de prélèvements, photos, suivi Marposs). Un essai
  nouvellement créé s'ouvre automatiquement pour la saisie ; les autres restent repliés.
  L'état ouvert/fermé de chaque tuile survit à la ressaisie d'une mesure (qui redessine
  l'écran) grâce à un suivi séparé, scénario + essai.
- Le résumé (fermé) du tiroir "Conditions de coupe et plaquettes" affiche maintenant la
  référence plaquette et le coût/pièce de chaque logement, plutôt que le numéro d'outil
  seul — l'info reste lisible sans avoir à déplier le tableau à 13 colonnes.

### Corrigé
- La coloration rouge du filet gauche d'un essai non conforme ne s'appliquait jamais
  (la classe posée par le code, `risk`, ne correspondait pas à la classe attendue par le
  CSS, `bad`) — corrigé au passage.

## [3.1.0] — 2026-08-29

Décluttering de l'écran de travail — les informations d'attribution (site, interlocuteurs,
mention confidentielle) et les aides secondaires n'ont pas leur place en permanence sous les
yeux ; elles sont soit déplacées en pied de document, soit rangées derrière une icône.

### Changé
- **En-tête écran** : le bloc site / interlocuteurs Stellantis / interlocuteur CeramTec est
  retiré de l'écran. Cette information reste dans les documents imprimés et exportés, mais
  déplacée en pied de page plutôt qu'en haut.
- **Bandeau « Confidentiel »** : retiré de l'écran (redondant avec le fait que l'outil ne
  quitte jamais le poste local). Conservé uniquement en pied des documents imprimés et du
  rapport de validation exporté, à côté de la mention site/interlocuteurs.
- **« Comment ça marche »** : réduit à une icône (rond bleu au survol/ouverture) au lieu d'une
  carte pleine largeur avec son intitulé en toutes lettres. Le contenu ne change pas, seul son
  déclencheur devient discret.
- **Légende champ éditable / calculé automatiquement** : les deux lignes de texte permanentes
  sont remplacées par un bouton compact (les deux pastilles de couleur) avec l'explication en
  info-bulle, posé à côté de l'icône d'aide.
- **Statut de sauvegarde** (barre d'outils) : le texte descriptif devient une pastille colorée
  (gris neutre / ambre en cours / vert exporté / rouge bloqué), le détail complet passant en
  info-bulle. Les indicateurs de la même famille dans le menu `•••` (dossier photos, révision)
  ne sont pas concernés, ils sont déjà dans un menu secondaire.

### Non affecté
- Aucune donnée, logique de calcul ou de validation modifiée.
- Le rapport de validation exporté et l'impression conservent l'intégralité de l'information
  (site, interlocuteurs, confidentialité), simplement repositionnée en pied de document.

## [3.0.0] — 2026-08-29

Refonte visuelle + coquille applicative — le plan de travail gagne un rail de navigation
permanent, et l'en-tête, le verdict et les chiffres clés sont retravaillés dans la charte SPK.
Changement structurel (nouvelle disposition en grille), d'où le passage en version majeure.

### Changé
- **Nouvelle coquille applicative** : rail sombre collé à gauche (`#0f2740`), plan de travail à
  droite. Le rail contient le logo, la sélection Ligne › Référence › OP, la liste des scénarios
  (coût/pièce et delta visibles sans naviguer) et les actions (export/import, PDF, réinitialisation).
  Sous 1080px, le rail repasse en flux normal au-dessus du contenu.
- Sélecteurs Ligne / Référence / OP regroupés dans un conteneur commun (`.ctx-rail`), collé en
  haut de son conteneur ; se replie automatiquement si les trois listes sont vides.
- En-tête transformé en carte à filet bleu SPK, eyebrow précédé d'un tiret rouge, titre en
  Archivo 800.
- Bandeau verdict : fond teinté plat (au lieu du dégradé) + barre d'accent de 5px à gauche selon
  l'état (référence / conforme / hors tolérance / en attente).
- Chiffres clés de pied de scénario agrandis (jusqu'à 44px), deltas présentés en pastilles.
- Cartes de scénario, encarts (notes, aide, Marposs, photos, backlog) et boutons harmonisés :
  rayons plus généreux, ombres portées cohérentes, repères de section en tiret rouge.
- Menu `•••` de la barre d'outils : s'ouvre désormais vers le haut depuis le pied du rail.

### Non affecté
- Aucune donnée, clé de stockage ou logique métier modifiée : sélection, saisie, mode atelier,
  suivi Marposs, export/import JSON/CSV/PDF, historique local — tout est inchangé.
- Rendu impression / export PDF inchangé (le rail est masqué à l'impression).
- Thème sombre (`prefers-color-scheme: dark` / `[data-theme="dark"]`) préservé tel quel.

### À vérifier
- Rendu non testé visuellement avant intégration (contrainte de l'outil de conception utilisé).
  À valider dans un navigateur réel (Edge/Chrome desktop, puis tablette) avant diffusion large.

## [2.5.0] — 2026-08-28

Refonte typographique — c'est la police condensée qui donnait à l'outil son côté
« documentation industrielle ».

### Changé
- **Titres : Open Sans Condensed → Archivo** (600/700/800). Le condensé compressait tout et
  évoquait la fiche technique ; Archivo a de la présence aux grandes tailles.
- **Chiffres : Courier New → IBM Plex Mono**, dessiné pour les contextes techniques. Dans un
  outil de mesure, les chiffres sont le sujet principal.
- **Corps de texte : Open Sans conservé** — c'est la police de la charte SPK, et les documents
  générés partent chez Stellantis sous cette identité.
- Tracking resserré aux grandes tailles, et chiffres tabulaires forcés partout où des nombres
  s'alignent en colonne (ils ne dansent plus d'une ligne à l'autre).

### Corrigé
- Nom de scénario tronqué dans l'en-tête (« Mixte T50013 — bol CBN + piste céramiq… ») :
  Archivo étant plus large, le champ occupe désormais sa propre ligne pleine largeur.

### Documentation
- Mode d'emploi PDF refait en 6 pages : adresse en ligne en couverture, nouvelle section
  « Lire un scénario » (ordre verdict → chiffres → graphique → essais → configuration),
  mode atelier, suivi Marposs, dossier local photos, suggestions avec image, installation
  en application sur Edge et sur iPad.

## [2.4.0] — 2026-08-28

Refonte de la hiérarchie de lecture et arrivée du mode atelier. L'outil ne se contente plus
d'afficher des données : il énonce sa conclusion.

### Ajouté
- **Bandeau verdict** en tête de chaque scénario : le gain formulé en une phrase
  (« −46,7 % de coût outil par pièce · 2× la durée de vie d'arête · validation en cours »),
  avec chips coût/pièce, durée de vie et taux hors tolérance. Le scénario de référence
  s'affiche comme « Référence de production — base 100 ».
- **Mode atelier** : saisie plein écran conçue pour être utilisée debout devant la machine,
  avec des gants. Champs de mesure à 78px, n° de pièce deviné à partir du pas réel de
  prélèvement, sélecteurs de logement et de point de mesure en gros boutons, barre de
  progression vers la charnière, retour immédiat conforme / hors tolérance après chaque
  validation, Entrée pour enregistrer. Écrit dans les mêmes données que la saisie tableau.
- Support tactile réel : `@media (pointer: coarse)` avec cibles à 44px minimum sur écrans
  tactiles uniquement, et breakpoint < 720px (KPI sur 2 colonnes, barre d'outils pleine
  largeur).

### Changé
- Nouvel ordre de lecture d'un scénario : verdict → chiffres clés → graphique → essais →
  configuration → rebut. La preuve visuelle passe avant les détails de configuration.
- Le tableau outils/logements se replie une fois la campagne lancée (déplié automatiquement
  tant qu'une référence plaquette manque, et toujours déplié à l'impression).
- Couleurs Marposs tokenisées (`--teal`, `--teal-strong`) et éclaircies en thème sombre.

### Corrigé
- **`<meta viewport>` absent** : sur iPhone/iPad la page se rendait en 980px puis rétrécissait,
  rendant l'outil inutilisable au doigt. C'était le blocage principal pour l'usage tablette.
- **`<meta charset>` absent** : risque d'accents cassés à l'ouverture du fichier en local.
- **Graphique vide à la première ouverture** sur les scénarios EMAG 1 : les données de départ
  ne passaient pas par `normalizeScenario`, donc la mesure restait dans `batt` sans être
  reportée sur Droite/Gauche.
- Contraste insuffisant du teal Marposs en thème sombre (3,03:1 → conforme).
- Flèches d'incrément désactivées en mode atelier (le piège qui rendait la saisie pénible).

## [2.3.0] — 2026-08-28

Simplification structurelle, pas seulement visuelle — "loin d'être radical" puis "sois plus
radical pour simplifier" ont motivé ce passage : réduire ce qui est visible en permanence,
pas seulement le restyler.

### Changé
- Barre d'outils réduite de 13 à 3 boutons visibles (Exporter, Importer, + Ajouter un
  scénario) ; tout le reste (CSV, Synthèse, Suggestions, Options, PDF, Rapport, Historique,
  Dossier local, Réinitialiser, Restaurer, nom de l'exportateur) déplacé dans un menu "•••".
- Tableau des outils/logements : colonnes Rayon de bec et ap (affinage Fr·Fa) masquées par
  défaut tant que ce module optionnel n'est pas activé — 13 colonnes au lieu de 15. κr reste
  toujours visible (utilisé aussi par le widget K, indépendant de Fr·Fa).

## [2.2.0] — 2026-08-28

Deuxième passage design, plus marqué que le 2.1.0 — "loin d'être radical" était le retour, donc
changements à effet visuel net cette fois plutôt qu'incrémental.

### Changé
- Onglets Ligne de production / Référence disque / OP transformés en **contrôle segmenté**
  (piste grise, segment actif élevé en pilule blanche avec ombre douce) — remplace les
  rectangles bordés bleu-sur-bleu.
- Chiffres clés (coût/pièce, coût/arête, temps de cycle) fortement agrandis (25px → 38px, plus
  gras) avec libellés réduits au-dessus, pour un vrai contraste "chiffre héros / légende".
- Cartes comparatives de scénarios (`tab-card`) : coins plus généreux, ombre portée douce,
  anneau bleu net sur la carte active (au lieu d'un bord rouge/bleu sans signification claire).

## [2.1.0] — 2026-08-28

Passage design "élégance dans la simplicité" — pas de nouvelle fonctionnalité, ni de rupture,
mais un changement visuel assez large pour mériter son propre numéro.

### Changé
- Nouveaux tokens de rayon (`--radius-lg/--radius/--radius-sm`) : coins plus doux sur les
  cartes, panneaux et contrôles (avant : 3px partout, très anguleux).
- Boutons repensés : fond neutre discret par défaut, couleur pleine réservée aux actions
  principales (Exporter, Ajouter un scénario), forme plus arrondie, léger effet de survol.
- Icônes de la barre d'outils et des sections Marposs/Photos remplacées par des icônes traits
  fins cohérentes (au lieu d'emojis).
- Titres de section : bleu appuyé remplacé par un gris neutre — la couleur ne reste que pour ce
  qui est interactif.

## [2.0.0] — 2026-08-28

Version de consolidation : marque le passage d'un usage exploratoire à un outil structuré,
partagé (dépôt GitHub, hébergement en ligne) et documenté au fil de l'eau via ce changelog.
Regroupe tout ce qui a été construit depuis la version initiale.

### Ajouté
- Hiérarchie complète **Ligne de production → Référence disque → OP → Scénario → Essai → Prélèvement**
  (avant : une seule référence, un seul niveau de scénarios).
- Modèle **Outil → Logement** par scénario (N outils, N logements chacun), avec code couleur par
  outil et charnière indépendante par logement (avant : bol/piste fixes).
- Mode EMAG 1 (mesure Droite/Gauche) avec bascule automatique selon la ligne de production.
- Widget **K** (indice thermique) par logement, et ratio **Fr/Fa** optionnel (activable par OP).
- Scénario **de référence (★)** interchangeable, base 100 pour les comparaisons de coût/cycle.
- Critère de validation dissociable par logement : charnière seule, ou charnière + tolérance.
- Suivi **Marposs** par essai : collage direct de l'extraction de production, fenêtre de l'essai
  surlignée sur le graphique, moyenne essai vs moyenne journée.
- **Photos par essai**, stockées comme de vrais fichiers dans un dossier local choisi par
  l'utilisateur (jamais dans le fichier d'échange JSON) — nécessite Edge/Chrome et la version en
  ligne de l'outil.
- Backup automatique dans ce même dossier local, en plus de la sauvegarde navigateur.
- **Historique local** (5 derniers points de reprise automatiques) et garde-fou au chargement si
  le fichier semble vide alors qu'une sauvegarde plus ancienne contient des données.
- Vue de synthèse comparative (tableau + graphique superposé multi-scénarios).
- Onglet **Suggestions** (remontées Matis/Arthur, avec pièce jointe image) et rapport de
  validation HTML autonome, incluant désormais le détail des prélèvements.
- Export CSV limité au scénario affiché, avec sélection des essais à inclure.
- Couleur fixe et cohérente par point de mesure (Inter/Exter...) sur le graphique de tendance.
- Export/import qui rouvrent sur l'onglet exact utilisé au moment de l'export.
- Installation possible comme application (Edge/Chrome), icône SPK dans l'onglet et à
  l'installation.

### Corrigé
- Perte de réactivité de la saisie clavier physique (un clic ne validait qu'un incrément).
- Précision des mesures (3 décimales, clavier numérique adapté).
- Double confirmation par saisie de texte avant "Réinitialiser" (au lieu d'un simple clic).

### Changé
- Hébergement de référence : `https://suivi-optimisation-septfons.surge.sh`, en plus du fichier
  local — mise à jour transparente pour Matis/Arthur (rechargement de page, plus d'envoi de
  fichier).
- Code versionné sur GitHub (dépôt privé), données et exports jamais versionnés (`.gitignore`).

## [1.0] — avant 2026-08-27 (rétroactif)

Première version en usage réel chez Stellantis Sept Fons : suivi mono-référence, scénarios
bol/piste fixes, export/import JSON manuel, tolérance unique par campagne.
