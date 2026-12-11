# Spec fonctionnelle v1 — Simulateur de prospective CPP (disque complet)

> Cadré avec Benjamin le 09/12/2026 (suite échange terrain avec Matis sur les objectifs CPP 2027).
> Périmètre : **disque complet** (OP10 + OP20 + OP40 d'une référence — **hors perçage** : OP30 sur toutes les lignes, OP25 sur HESSAPP, conservés uniquement pour les temps de coupe) · **zéro écriture sur la Prod** · **zéro mention SPK / CeramTec / K / P_req**.

---

## 1. Objectif terrain

Permettre à Benjamin et Matis, en 2 minutes pendant une réunion, de :
- **Mixer** les scénarios existants d'un disque (un scénario au choix par OP).
- **Simuler à la volée** un changement de **prix plaquette**, de **charnière** (ou de nombre d'arêtes) sur n'importe quel logement, sans créer ni casser aucun scénario Prod.
- **Saisir un volume annuel 2027** et un **objectif CPP** (`€/pièce` ou `−X %`), et voir immédiatement si l'objectif est atteint.
- **Enregistrer** plusieurs simulations nommées pour les rouvrir plus tard.
- **Sortir un rapport HTML imprimable en PDF** propre (1–2 pages A4) pour Matis et Benjamin.

---

## 2. Où il vit dans l'application

- Accessible depuis **Synthèse** via un onglet / bouton dédié **`Prospective CPP`** (et depuis le menu Outils si besoin).
- Travaille sur la **référence de disque sélectionnée** (ex. `EMAG 2 · DV356×26` ou `PCI 4 · DP268×12`), avec un sélecteur rapide `Ligne / Disque` en haut pour changer de disque sans quitter le simulateur.

---

## 3. Structure de l'écran (3 blocs, zéro surcharge)

### Bloc 1 — Bandeau décisionnel (fixe en haut, recalcul instantané)
- **Sélecteur de simulation** : `[Nouvelle simulation]` / liste des simulations enregistrées pour ce disque (`Budget 2027 prudent`, `Plan LKT640 + Finition`…).
- **4 chiffres clés côte à côte** :
  1. **CPP Prod** (`€/pièce`)
  2. **CPP Simulé** (`€/pièce` + écart en `€/pièce` et `%`, vert si baisse, rouge si hausse)
  3. **Gain annuel** (`€/an`, calculé avec le volume simulé)
  4. **Objectif CPP** : champ libre (`€/pièce` ou `−%`) + barre d'avancement (*« 78 % atteint — reste 0,0042 €/p »* ou *« Objectif dépassé de 0,0021 €/p »*).
- **Paramètres globaux de la simulation** :
  - **Volume annuel simulé** (prérempli avec le volume Prod du disque, modifiable librement pour les prévisions 2027).
  - **Option temps de coupe / cycle (non obligatoire, case à cocher)** : désactivée par défaut pour garder un écran 100 % CPP ; une fois cochée, affiche en plus le **temps de coupe Prod → Simulé** (et l'écart en secondes/pièce) par OP et au total, ainsi que dans le rapport PDF.
  - **Note / commentaire** (optionnel, repris dans le rapport PDF).
- **Actions** : `Enregistrer` · `Dupliquer` · `Réinitialiser` · `Rapport PDF` · `Supprimer`.

### Bloc 2 — Mixeur par OP (vue disque complet)
Un tableau synthétique, 1 ligne par OP (`OP10`, `OP20`, `OP30`, `OP40`) + 1 ligne **Total disque** :
- **OP**
- **CPP Prod** (`€/pièce`)
- **Scénario choisi** (menu déroulant listant les scénarios existants de cette OP : `Prod (réf.)`, essais, etc.)
- **Ajustements manuels** (badge ex. `2 logements modifiés` si des prix/charnières ont été retouchés dans cette OP)
- **CPP Simulé** (`€/pièce`)
- **Écart** (`€/pièce`, `%` et `€/an`)
- Clic sur une OP → déplie son détail logements juste en dessous (Bloc 3).

### Bloc 3 — Bac à sable logements (« Et si… ? »)
Deux modes d'affichage (1 clic pour basculer) :
- **Par OP** (logements de l'OP dépliée)
- **« Où est l'argent ? »** (tous les logements du disque triés du plus cher au moins cher en `€/an`, pour cibler tout de suite les 3–4 postes qui pèsent le plus)

Pour chaque logement :
- Poste / logement + désignation plaquette (ex. `T525 D1 · RCGX 090700`)
- **Prix (€)** : valeur scénario affichée en discret, **champ éditable** pour la simulation
- **Arêtes** : valeur scénario, éditable si besoin
- **Charnière (pièces)** : valeur scénario, **champ éditable** pour la simulation
- **CPP Prod → CPP Simulé** + **Gain €/an**
- Tout logement modifié prend un repère visuel discret (`modifié`) + un petit bouton `↺` pour le remettre à sa valeur d'origine.

---

## 4. Rapport HTML imprimable PDF (1 clic)

Ouverture dans un onglet propre prêt à imprimer (`Ctrl+P` / Enregistrer en PDF, `@media print` soigné, A4 portrait, 1 à 2 pages max) :
1. **En-tête sobre** : Titre de la simulation, Ligne / Disque, Date, Volume annuel retenu (ex. `Prévision 2027 : 135 000 pièces/an`), commentaire.
2. **Encadré Résumé exécutif** : CPP Prod, CPP Simulé, Gain `€/pièce`, Gain `%`, Gain annuel `€/an`, statut vs Objectif 2027.
3. **Tableau récapitulatif par OP** (`OP10` à `OP40` + Total) : Scénario retenu, CPP Prod, CPP Simulé, Écart `€/p`, Écart `€/an`.
4. **Tableau « Leviers activés »** : **uniquement** les changements par rapport à la Prod (scénarios non-Prod sélectionnés + logements dont le prix, les arêtes ou la charnière ont été modifiés, avec `Avant → Après` et le gain `€/an` de chaque levier, trié du plus gros gain au plus petit).
5. **Pied de page** : date d'export, mention « Simulation prospective — ne modifie pas les références production ». **Aucune mention SPK / CeramTec / K / P_req.**

---

## 5. Règles techniques et sécurité des données (pour l'implémentation DEV)

- **Isolation totale de la Prod** : une simulation ne modifie **jamais** `lignes`, `scenarios` ni `catalogue`. Elle ne stocke que les **choix et surcharges** :
  ```json
  {
    "id": "sim-...",
    "nom": "Hypothèse 2027 - Matis",
    "ligneId": "...",
    "referenceId": "...",
    "dateMaj": "2026-12-09T...",
    "volumeSimule": 135000,
    "objectifCpp": 0.155,
    "note": "",
    "choixOp": { "opId": "scenarioId" },
    "surcharges": {
      "opId::logementKey": { "prix": 8.90, "charniere": 150, "aretes": 8 }
    }
  }
  ```
- **Recalcul toujours vivant** : comme la simulation ne stocke que les surcharges, si Matis met à jour un prix ou une charnière en Prod demain, toutes les simulations héritent automatiquement des vraies valeurs Prod sur les logements non surchargés.
- **Stockage** : persistance locale + shard cloud dédié isolé (ex. `k:simulations` ou `sim:<refId>`), inclus dans l'export JSON complet, sans toucher aux shards `sc:*` existants.
- **Cible** : développement et recette sur **DEV** d'abord (PROD gelée).
