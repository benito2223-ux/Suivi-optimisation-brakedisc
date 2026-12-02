# Cadrage produit & plan de réalisation — Refonte progressive Sept-Fons

> **Statut :** Arbitrage validé par Benjamin le 02/12/2026 — **plan de lancement** (aucun code modifié dans cette phase).
> **Base de départ vérifiée :** dépôt `Stellantis_SeptFons`, branche `programmes-4.174.0`, commit `58c0c93`, application **`v4.174.1`** (déjà déployée en PROD et en DEV depuis le 01/12/2026 avec 22 programmes CN injectés ; `VERROU.md` libre).
> **Destination de livraison :** DEV **`https://suivi-optimisation-projet.surge.sh/`** (jamais de déploiement Surge — DEV ou PROD — sans feu vert explicite de Benjamin à chaque livraison).

---

## 1. Arbitrage produit

Refonte progressive de l'application existante autour de **trois entrées complémentaires** — **`Reprise` / `Chantiers` / `Postes`** — afin de préserver les fonctions métier tout en recentrant l'expérience sur la collaboration quotidienne entre Benjamin et Matis :

1. **Finalité retenue :** retrouver le contexte technique, poursuivre les essais et conserver les décisions avec leurs preuves.
2. **Rôles complémentaires des 3 entrées :**
   - **`Reprise`** : rassemble les changements significatifs, les suites convenues et les essais nécessitant une clarification.
   - **`Chantiers`** : relie les configurations et les essais autour d'un problème technique durable, éventuellement transversal.
   - **`Postes`** : donne un accès direct aux conditions de coupe, logements, essais, courbes et programmes CN.
3. **Parcours atelier sans détour :** Matis doit pouvoir consulter ses conditions ou enregistrer un essai directement depuis le **`Poste`**, sans créer ni ouvrir un chantier.
4. **Transversalité & place de l'économie :**
   - La **recherche technique** reste accessible depuis ces trois entrées.
   - L'**économie** accompagne les comparaisons et les bilans, **sans jamais conditionner la reconnaissance d'un résultat technique** (ex. gain de temps de coupe ou d'usure).

---

## 2. Corrections techniques intégrées au cadrage

- **Borne inférieure d'un essai conforme :** un essai conforme jusqu'à la pièce 50 établit une tenue **d'au moins 50 pièces** — il ne démontre pas une tenue supérieure.
- **Mesure hors seuil vs charnière conforme :** une mesure hors seuil à la pièce 50 ne démontre pas une charnière conforme de 50. Toujours distinguer :
  1. la **dernière pièce conforme**,
  2. la **première pièce hors seuil**,
  3. la **dernière pièce mesurée**.
- **Statut documentaire distinct de l'issue physique :** **`« À dépouiller »`** reste séparé de l'issue physique (un essai peut être terminé normalement et attendre encore son dépouillement).
- **Propositions automatiques = suggestions uniquement :** une correspondance d'outil, de nuance ou de MABEC ne confirme ni l'applicabilité technique ni le déploiement en production.

---

## 3. Plan de réalisation (Lots 0 → 5)

Chaque lot doit aboutir à une **version utilisable et vérifiée**. Le **premier incrément visible à viser en DEV** est la **gestion fidèle des essais (Lot 1)** accompagnée des **fondations nécessaires à la conservation des données (Lot 0)**.

| Lot | Résultat attendu | Condition de passage |
|---|---|---|
| **0 — Base et conservation des données** | État de référence `v4.174.1`, inventaire des données, export complet et restauration vérifiable, configuration DEV identifiée. | Une restauration restitue les informations utiles, pièces jointes et programmes compris. Les connexions de données utilisées par DEV sont explicites. |
| **1 — Essais fidèles au terrain** | Fin physique, documentation et conclusion technique deviennent distinguables. La clôture conserve la cible. | Les cas « terminé sans limite atteinte », « résultats attendus », « limite atteinte » et « incident » sont représentables sans faux motif. |
| **2 — Mémoire et recherche** | Recherche dans outils, logements, nuances, observations, conclusions et conditions enregistrées. Accès direct aux essais et à leur contexte. | Une ancienne condition ou un échec peut être retrouvé sans connaître le titre du scénario. |
| **3 — Reprise de collaboration** | Dernier point commun, changements significatifs et suites ouvertes réunis dans une entrée cohérente. | Le parcours de retour après quinze jours fonctionne sur DV356, y compris les informations anciennes récemment complétées. |
| **4 — Chantiers et montages** | Regroupement des données existantes, suggestions de rattachement, déploiement par logement, référence historique distincte du montage courant. | LKT640 peut être représenté comme partiellement déployé, sans duplication des essais ni effacement de la comparaison historique. |
| **5 — Navigation et bilans** | Fusion des destinations redondantes, consultation au poste simplifiée, bilans techniques et économiques cohérents. | Les parcours Benjamin et Matis restent complets, sur ordinateur et tablette, avec fonctionnement hors ligne vérifié. |

---

## 4. Décisions de conception

1. **Projets existants vs nouvelle structure :** les `projets` existants dans l'application seront examinés en priorité comme support possible des `Chantiers`. Une nouvelle structure de données ne sera introduite que si elle apporte une capacité précise que leur adaptation ne permet pas.
2. **Journal, dates et historique :**
   - Le journal conserve les événements significatifs et leurs corrections.
   - Les **dates d'observation**, **de saisie** et **de confirmation** restent distinguables lorsqu'elles sont connues.
   - Les informations historiques reconstituées portent explicitement leur origine.
3. **Fin du protocole 5× comme preuve universelle :** l'application cesse de présenter le 5× comme preuve obligatoire uniforme. Elle expose à la place :
   - les **essais documentés**,
   - les **exigences applicables** (avec identification de l'origine de toute exigence formelle),
   - la **décision industrielle explicite** (et ses éventuelles réserves).
4. **Confirmation du montage réel :** la confirmation d'un montage s'effectue au **périmètre réellement observé**, jusqu'au **logement** lorsque nécessaire. Un prix inférieur ou un statut ancien ne suffit jamais à déduire le montage actuel.
5. **Anti-bureaucratie :** la complexité de traçabilité et d'état est absorbée par l'outil autant que possible ; la saisie humaine n'est demandée que lorsqu'elle change le sens ou l'interprétation du résultat.

---

## 5. Points de vigilance déjà identifiés pour le Lot 0 (vérifiés sur `58c0c93`)

- **Export / Restauration (`bilan_economique.html:5746-5773`, `6483-6521`, `26343`) :** `exportData()` n'exporte aujourd'hui que `lignes`, `projets`, `responsables`, `backlog` et les IDs actifs — **9 des 12 clés partagées `SY_CLES_PARTAGEES`** (`specsUsine`, `livraisons`, `catalogue`, `plan`, `conso2025`, `consoReelle`, `planSource`, `consoSemaines`, `planReglages`) et les contenus des programmes CN (`op.programmes` / `sync_blobs`) manquent ou demandent vérification en aller-retour complet `export -> import -> restauration`.
- **Isolement Supabase DEV (`cxjfyaorkkxemjnollnj`) :**
  - `bilan_economique.html:26345` sépare bien l'espace `sync_shards` (`SY_ESPACE = "dev"` sur `suivi-optimisation-projet.surge.sh` vs `"prod"` sur `suivi-optimisation-septfons.surge.sh`).
  - **En revanche**, `checkup.html:635,776` lisait `p_espace: "prod"` en dur et écrivait dans la table partagée `checkup_journal`, et le bucket `photos` est unique sur l'instance. Cet isolement est verrouillé côté client dans le Lot 0 avant tout essai écrivant en DEV :
    - **Bucket Storage `photos` (portée client uniquement) :** les garde-fous mis en place dans le Lot 0 (validation/normalisation de chemin, préfixe `dev/`, blocage `GET`/`DELETE` hors espace) reposent **uniquement côté client** et **ne constituent pas une séparation des droits côté serveur** (PROD et DEV partageant le même projet Supabase et le même rôle authentifié).
    - ***Outils › Checkup* (`bilan_economique.html`) :** la consultation de `checkup_journal` est désactivée hors PROD (`SY_ESPACE !== "prod"`, 0 requête réseau) tant qu'une migration serveur dédiée n'est pas validée et appliquée.
    - **`checkup.html` en DEV / local :** tout `POST` vers `checkup_journal` est bloqué (0 requête réseau) et un bandeau/retour visuel explicite sur chaque écran et dans la feuille d'écart indique immédiatement que la saisie n'est **pas enregistrée sur le serveur**.

---

## 6. Vérifications obligatoires avant chaque livraison DEV

1. **Fonctions, parcours et données :** vérifier les fonctions modifiées, les parcours complets dans l'interface (ordinateur et tablette / hors ligne le cas échéant) et la conservation des données.
2. **Tests non-régression (`build_harness.py` ×2 verts obligatoires) :** compléter la suite de tests existante sur les régressions identifiées — notamment la clôture sans écrasement de cible, les limites de charnière (`dernière conforme / 1re hors seuil / dernière mesurée`), les déploiements partiels au logement et les doubles comptages.
3. **Jeu de fichiers & contrôle post-publication :** déployer le jeu complet des fichiers requis (coque + checkup + microscope si embarqué/servi), puis contrôler par `curl` + MD5 la version servie, tous les fichiers attendus (HTTP 200), les fichiers internes en 404, et le comportement de mise à jour PWA (`service-worker.js`).
4. **Isolement DEV :** vérifier la configuration Supabase (et utiliser un jeu de données de validation dédié) avant tout essai susceptible d'écrire depuis l'environnement DEV.
5. **Règles permanentes du projet :**
   - Prendre et libérer le verrou (`VERROU.md`) — un seul codeur à la fois sur `bilan_economique.html`.
   - Confidentialité SPK : aucune formule interne de charge ou puissance machine exposée dans l'interface ; utiliser exclusivement les désignations de nuances SPK.
   - Tracer chaque lot validé et chaque déploiement dans `ECHANGES.md` et `CHANGELOG.md`.

---

## 7. Critère de réussite

Après quinze jours d'interruption :
- Benjamin et Matis doivent pouvoir retrouver immédiatement ce qui a changé, comprendre ce qui reste incertain, consulter les conditions réellement essayées et reprendre la suite convenue.
- Au poste, Matis doit pouvoir effectuer son geste courant (consulter conditions/charnières, saisir un essai ou un relevé) avec moins d'hésitations et moins de ressaisie.
