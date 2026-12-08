# Demande à Z Code — v1a « La Boîte à Fernand » · onglet nomenclatures (décidé par Benjamin le 08/12/2026)

> **Sujet** : la Boîte à Fernand v1a — consultation des nomenclatures outil ↔ pièces
> détachées, recherche bidirectionnelle MABEC ↔ ref fournisseur ↔ outil, saisie MABEC et
> validation par Matis. **Extension de l'existant, aucune nouvelle surface.**
> **Décisions verrouillées** : D1–D10 (voir `SYNTHESE_BOITE_A_FERNAND_2026-12-08.md` §3 et §7).
> **Statut** : GO conditionnel Timon — v1a frugale. NO-GO si tout d'un bloc.
> **Périmètre v1a** : onglet dans `#cataloguePanel` + Ctrl+K + Carte Atelier + import CSV/JSON
> appoint + validation. **Hors périmètre (v1b)** : bloc « Pièces détachées » dans la fiche
> logement, rattachement automatique au logement de l'app, photos.

---

## 0. État mesuré avant d'écrire cette demande (re-mesurer avant le premier patch)

- `bilan_economique.html` : `TOOL_VERSION = "4.182.0"` (L19987). **Plusieurs sessions
  travaillent ce repo en parallèle** : relancer `git log --oneline -5` + `grep TOOL_VERSION`
  au moment du premier patch, et prendre le verrou (VERROU.md, commits séparés pris/libéré).
- ⚠️ **La branche locale `dev` est derrière `origin/dev` de 5 commits** (mesuré le 08/12) :
  `git pull` AVANT de commencer, confronter les ancres ci-dessous au fichier pullé.
- Ancres vérifiées (le 08/12, base 4.182.0) :
  - `<div class="panel panel-large" id="cataloguePanel" hidden>` L2756 ;
  - `renderCatalogue()` L24059, `renderCatalogueDatlists()` L23988 ;
  - tableau `catalogue` plaquettes : **L6050–6082 — NE PAS TOUCHER** (324 occurrences ;
    alimente `#catMabec`, exports, propagation prix/arêtes/DDV) ;
  - `PJ_PREFIXE = "§pj§"` L14630, mécanique blobs L29526–29546 ;
  - `SY_CLES_PARTAGEES` L29456 — **12 clés aujourd'hui** (test « porte les 12 clés » L36057) ;
  - `syDecouper()` L29555, `cloudSync` = `sySync` L30646 ;
  - palette Ctrl+K : `construireIndexRecherche()` L16029, `normaliserRecherche()` L16010 ;
  - Carte : `ouvrirCarte()` L22675, `#carteBtn` L18314.

---

## 1. Structure de données — `nomenclature`, isolée du `catalogue`

Nouvelle clé d'état de premier niveau **`nomenclature`** (structure séparée du tableau
`catalogue`, reliée à lui par MABEC quand il existe). Hiérarchie :

```js
nomenclature = {
  articles: [{ id, refFournisseur, mabec, aliases: [], type, libelle, prix }],
  outils:   [{ id, machine, outil, refPorteur, planPj, statut,
               logements: [{ id, nom, statut,
                             composants: [{ id, articleId, role, qte, statut, variante,
                                            groupe, source, verifieLe, verifiePar }] }] }]
}
```

Règles impératives (issues de l'avis Timon, toutes acceptées) :

1. **`id` interne immuable** = clé primaire de chaque article/composant (`uid("art")`,
   `uid("nlo")`, `uid("nco")` — jamais Date.now() seul). `refFournisseur`, `mabec`,
   `aliases[]` sont des **champs indexés, jamais la clé étrangère** : `composants[].articleId`
   pointe l'`id`.
2. **Statut obligatoire** : toute entrée créée (import ou saisie) nait `a_verifier`.
   Validation = 1 clic → `validee` + `verifieLe` (date ISO) + `verifiePar`. Pas de statut
   « validée » posé en masse, jamais par un import.
3. **`variante`** porte les alternatives (« OU plaquette OU cartouche ») : groupe A/B avec
   libellé. La recherche remonte TOUTES les variantes, avec badge visible.
4. **`groupe`** porte les sous-ensembles décomposés (anti-vibreur : corps nu, touche,
   ressort, vis ×2, écrou).
5. **`qte`** obligatoire à l'affichage (ex. « 2 vis »), défaut 1.
6. **Plans** : `planPj` = référence `§pj§<sha>` (mécanique pièces jointes existante,
   IndexedDB + dédup SHA — L14626–14630, L29526–29546). **JAMAIS de base64 dans
   `nomenclature`.** Plan rattaché au **porteur** (fallback outil) — un porteur partagé
   par 3 outils ne duplique pas le PDF (cas réel `Z000544226` : T413/T513/T546).
7. **`machine` est un identifiant libre** (`EMAG`, `HESSAPP`, `PCI`, …) — rien ne présume
   d'EMAG dans le modèle. Les fichiers des autres lignes seront des jeux de données de plus.
8. **Cellule vide ≠ article** : une pièce sans ref dans la source est soit « référence
   manquante — à compléter » (une ligne), soit absente — jamais un article générique partagé.

### 1.1 Cloud et export — le shard `k:`

- Ajouter **`"nomenclature"` à `SY_CLES_PARTAGEES`** (L29456) : la nomenclature voyage
  dans la synchro cloud v2 (shard `k:nomenclature`), les exports et les backups — sinon les
  saisies MABEC de Matis restent sur son poste.
- **Mettre à jour le test L36057** (« porte les 12 clés ») → 13 clés. Une porte harnais
  dédiée couvre le shard (§5, P2).
- Rétrocompatibilité : un état sans la clé se charge proprement (`nomenclature` par défaut
  à `{ articles: [], outils: [] }` — le repli vient de l'état existant, **pas d'un littéral
  recodé** : vérifier la liste des littéraux gardés du build avant d'écrire un défaut).
- Aucune écriture de `nomenclature` dans les scénarios, essais ou logements. Le filet undo
  n'est pas étendu à la nomenclature (hors périmètre v1a : la saisie est idempotente et
  réversible par statut, pas par undo).

---

## 2. Les trois sens de recherche (fonctions PURES, exportées dans `API`)

Helpers purs, zéro accès DOM au top-level, exportés pour `runTests` :

| Fonction | Entrée → Sortie |
|---|---|
| `nomenclatureRechercherArticle(terme)` | ref fournisseur, MABEC ou alias (toutes variantes d'espacement) → liste d'articles + **leurs montages** (outil, machine, logement, rôle, qte, variante, statut) |
| `nomenclatureRechercherOutil(outilOuPorteur)` | `T511` ou `Z000544226` → fiche outil complète (logements, composants, plan) |
| `nomenclatureIndexRecherche()` | la liste aplatie pour la palette Ctrl+K : **une entrée par ARTICLE** (tous montages dans `detail`) + **une entrée par OUTIL** — jamais par ligne de montage, la palette se noierait sinon |

**Normalisation compacte — prérequis du match** : `normaliserRecherche()` (L16010) ne
supprime ni espaces ni tirets, `motsRecherche()` découpe sur `\s+`. Indexer chaque terme
recherchable en **deux formes** : la forme lisible et la **forme compacte alphanumérique**
(`Z000546266`), pour que `Z 000 546 266`, `Z000546 266` et `Z000546266` matchent tous
les trois. Les pièces sans ref ni MABEC sont cherchables par libellé (`Crochet LARGE`).

---

## 3. UI v1a — trois greffes, aucune nouvelle surface

### 3.1 Onglet « Boîte à Fernand » dans `#cataloguePanel`

- Un **onglet** du panneau catalogue existant (mode du `#cataloguePanel`, pas un nouveau
  panneau — D5). Ouverture depuis la toolbar catalogue existante.
- **Vue outils** (par défaut) : par machine (`EMAG`, `HESSAPP`, `PCI`), une liste d'outils
  → fiche outil : ref porteur, logements D1/D2, composants par logement (rôle, article,
  qte, variante, MABEC, statut). **Densité** : tout voir sans faire défiler, pièces repliées
  par logement (état de repli conservé comme les autres accordéons).
- **Recherche en tête** : un champ unique qui passe par `nomenclatureRechercherArticle` /
  `nomenclatureRechercherOutil` — je tape un MABEC, une ref EMAG ou un outil, je tombe sur
  la fiche. Résultat : fiche article avec « **montée sur** T511 D1, T513 D2… » cliquable.
- **Saisie MABEC** : champ éditable sur chaque composant (datalist sur le catalogue
  plaquettes existant quand type = plaquette), écriture dans `nomenclature.articles`,
  propagée à tous les montages du même article.
- **Validation 1 clic** : bouton sur l'outil et sur chaque composant — `a_verifier →
  validee`, avec `verifieLe` + `verifiePar` automatiques. Jamais de « tout valider ».
- **Plan** : bouton « attacher un plan » au porteur (fallback outil) → mécanique `§pj§`
  existante ; vignette + agrandissement ; attachement **manuel** (aucun parsage du nom de
  fichier — noms incohérents constatés : numéro de dessin EMAG, ref porteur, marque).
- **États vides sur une ligne** : « MABEC à compléter (Matis) », « référence manquante —
  à compléter ». Pas de bloc d'erreur, pas de bloc décoratif.
- **Couleurs** : `a_verifier` = orange, `validee` = vert — sémantique fixe, jamais de rouge
  pour une info neutre.
- **Champ `prix` optionnel** sur les détachées, vide au départ, strictement isolé du calcul
  CPP plaquettes (aucune lecture par le moteur économique).

### 3.2 Palette Ctrl+K

Les entrées `nomenclatureIndexRecherche()` sont fusionnées dans `construireIndexRecherche()`
(type `nomenclature-article` / `nomenclature-outil`, sous-libellé machine). Le clic ouvre
l'onglet Boîte à Fernand sur la fiche visée (via le panneau catalogue — navigation par le
rail, pas d'empilement de panneaux : règle 4.100.4).

### 3.3 Carte Atelier

La tuile machine propose l'accès nomenclature de sa ligne (même geste que le reste de la
tuile). Zéro donnée fictive : la tuile machine des lignes sans nomenclature n'affiche rien
de nouveau.

---

## 4. Amorce de données (D7/D10) — seed limité aux références validées

**Pas d'import en bloc du fichier 2020, jamais.** Le seed est un **JSON de ~8 outils**
fourni en pièce jointe de cette demande, chargé via un **import JSON/CSV dédié dans
l'onglet** (bouton d'import, format = la structure §1, lecture de fichier local — même
geste que l'import d'essais, jamais un embedded dans le HTML) :

| Ligne | Seed |
|---|---|
| EMAG | T541 (`Z000 546 844`), T542 (`Z000 546 845`), T548 (`Z000 546 840`), T549 (`Z000 546 841`), porteur `Z000544226` (T513 + alias T413/T546, à vérifier) |
| HESSAPP | « Kenna finition » : 2 outils à identifier (`63262715_nxd_000~00_S01`, `63262375_nxd_000~01_S01`) |
| PCI | T6401 (TONGTAI) |

- **Toutes les entrées naissent `a_verifier`** — y compris les liens outil↔porteur issus du
  fichier 2020 (les plans du Drive sont les seuls éléments validés, et ils s'attachent
  manuellement).
- Les composants des logements ne sont **pas pré-remplis** depuis le fichier 2020 : Matis
  les saisit ou les importe au fil de l'eau. Le JSON seed ne porte que la structure
  outils/porteurs/logements ci-dessus.
- Import CSV **appoint** : colonnes fixes (`machine, outil, refPorteur, logement, role,
  refFournisseur, mabec, qte, libelle`) pour les listes ERP de Matis — même stratégie de
  fusion que le catalogue : l'entrant gagne sur conflit, `a_verifier` par défaut.

---

## 5. Portes harnais exigées (casse A/B définies, contre-regard obligatoire)

Le harnais teste le FICHIER DE DÉPLOIEMENT (copie dans `%LOCALAPPDATA%\Temp`, relancer
`python3 build_harness.py` avant tout `node h451.js`, exiger « VERDICT : tout est vert »).

| # | Porte | Casse A (doit faire tomber) |
|---|---|---|
| P1 | **`catalogue` intouché** : le nombre de champs écrits sur les entrées catalogue est inchangé ; aucune entrée de `nomenclature` n'apparaît dans le tableau `catalogue` | injecter un composant détaché dans une entrée `catalogue` → la porte doit tomber |
| P2 | **Shard cloud** : `SY_CLES_PARTAGEES` contient `nomenclature` ET le payload d'export la porte ; ET la branche normale (état sans la clé) ne casse pas le chargement | retirer la clé du tableau → tombe ; état sans `k:nomenclature` au chargement → doit rester vert (couverture des DEUX branches) |
| P3 | **Match compact Ctrl+K** : `Z 000 546 266`, `Z000546 266` et `Z000546266` remontent tous les trois le même article | retirer la forme compacte de l'index → tombe |
| P4 | **Statut par défaut + traçabilité** : toute création nait `a_verifier` ; la validation écrit `verifieLe` + `verifiePar` ; aucun chemin ne pose `validee` en masse | valider sans traçabilité → tombe |
| P5 | **Bidirectionnalité pure** : MABEC → montages, ref EMAG → article, outil → nomenclature (fixtures : un article monté sur 2 outils ; un article SANS ref ni MABEC trouvé par libellé) | casser une des trois directions → tombe |
| P6 | **Aucun base64 dans `nomenclature`** : export et import refusent un `dataUrl` dans la structure, acceptent `§pj§<sha>` | injecter un `dataUrl` → tombe |

Fixture P5 incomplète = porte fausse : poser la donnée qu'on filtre (règle déjà apprise).

## 6. Recette visuelle (obligatoire — le harnais est aveugle au rendu)

`scripts/capture_ui.py` avant/après + `outils/mesure_41301.py` à 1440 ET 390 : l'onglet
catalogue n'a pas de débord, la fiche outil tient sans scroll horizontal, l'ouverture
depuis Ctrl+K et depuis la tuile Carte referme les surfaces voisines (exclusivité
4.100.4 — vérifier au DOM `panel.hidden` croisés, pas seulement à la capture).

## 7. Critères de fin (definition of done)

1. `runTests()` vert + les 6 portes P1–P6 vertes **et contre-regardées** (régression
   injectée → chaque porte tombe ; restauration au md5 identique).
2. `node outils/build-coque.mjs` passe (fail-loud), `node --check` par bloc après chaque
   série de patches, noyau : `git pull` avant, verrou pris/libéré en commits séparés.
3. Version : fonctionnalité → **x+1.0** (re-mesurer `TOOL_VERSION` au premier patch ;
   4.182.0 au jour de l'écriture → 4.183.0 attendu) + CHANGELOG + NOUVEAUTES (objets
   `{version, date, points:[…]}`, langage utilisateur).
4. Tour écrit dans `ECHANGES.md` (fin du Journal), **PROD : rien** — dev déployé sans aval
   (rituel : build → re-lire `TOOL_VERSION` dans `dist/` → surge `./dist` → curl md5 →
   sensibles en 404 → prod re-vérifiée inchangée).
5. Seed JSON joint livré et testé en import réel (les ~8 outils apparaissent, tous
   `a_verifier`, aucun composant pré-rempli).

## 8. Hors périmètre (à ne PAS faire dans ce tour)

- Bloc « Pièces détachées » dans la fiche logement (v1b — après usage réel validé par
  Matis, et après avoir défini la règle de rattachement `(ligne, ref, OP, scénario, outil,
  logement)`).
- Les 26 photos du fichier xlsx (photos optionnelles, D2 — pas d'image embarquée).
- Tout import du fichier 2020 (D7).
- Accès par identité / restriction d'accès (D8 : rien de spécial).
- Undo sur la nomenclature.
