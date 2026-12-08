# Explicatif pour discussion — « La Boîte à Fernand » · nomenclatures MABEC ↔ outil (toutes lignes)

> **Sujet** : donner à Fernand (CGO Sept Fons — centre de gestion des outils : réparation,
> remplacement, demandes d'achat, banc de pré-réglage) et aux régleurs un accès direct à la
> nomenclature de chaque outil/logement, avec un moteur de recherche MABEC ↔ ref fournisseur
> ↔ outil/logement.
> **Décision de Benjamin (8/12/2026)** : PAS une nouvelle feature. La Boîte à Fernand se
> **greffe sur l'existant** (fiche logement, palette Ctrl+K, Carte Atelier, catalogue).
> **Périmètre** : toutes les lignes, pas uniquement EMAG — le modèle est machine-agnostique.
> **Statut de ce document** : EXPLICATIF DE DISCUSSION. Rien n'est codé ; les points §6 sont
> ouverts, les avis des agents sont attendus question par question.

---

## 0. Ce qui a été vérifié avant d'écrire ce document

Ce qui existe déjà dans l'outil (vérifié par lecture du monolithe `bilan_economique.html`,
branche de travail) :

| Besoin | Existant | Où |
|---|---|---|
| Un MABEC = une clé d'article | catalogue plaquettes v4.85 : `{ mabec, iso, prix, aretes, ddv }`, autocomplete `#catMabec` | catalogue |
| Le MABEC comme clé du logement | `codeArticle` (v4.72 « un MABEC = un article = un logement », unification v4.158.1) | fiche logement |
| MABEC provisoires pour les essais | `PLA###` (v4.153) pour les plaquettes en essai non codées | catalogue/essais |
| Rapprochement par MABEC | « Même MABEC … » score +3 dans les recommandations | rapprochement d'essais |
| Recherche transversale | palette **Ctrl+K** (v4.14), `construireIndexRecherche()` indexe lignes, OP, scénarios, essais, projets | toolbar |
| Vue « une tuile par machine » | Carte Atelier (`#carteBtn`, `ouvrirCarte`) | toolbar |
| Plans PDF attachés | `plan.dataUrl` par scénario (avec filet undo « hors filet » si > 3 Mo — ne pas casser) | fiche scénario |

**Conclusion : la moitié du moteur existe.** Ce qui manque : la table des **pièces détachées**
(assise, vis, bride, cartouche, anti-vibreur… — aujourd'hui inexistante dans l'app), le lien
**outil/machine ↔ logements ↔ pièces**, et l'indexation de tout cela dans la palette.

---

## 1. La source de données brute

`archives Ceramtec/Nomenclature_outils,_EMAG.xlsx` — doc 01360_18_00312 V00, J. Chabanet,
**18/02/2020**. 10 feuilles, une par machine EMAG :

| Feuille | Machines | Particularités |
|---|---|---|
| 1 | T511, T513, T515 | D1/D2 : Plaquette, Bride, Assise, Vis |
| 2 | T517, T519 (élec) | idem |
| 3 | T521, T523 | idem |
| 4 | T525, T527 | T525 mono-logement ; **T527 D2 : « OU Plaquette » (alternative plaquette OU cartouche)** |
| 5 | T529, T5211 (élec) | T5211 D2 : plaquette OU cartouche + anti-vibreur |
| 6 | T543, T546, T547 | brides 671, « Assise + vis » groupées, bride plate + insert carbure |
| 7 | T5409 (élec) | mono-logement |
| 8 | T541, T542 | **Vis sans référence** |
| 9 | T548, T549 | T549 D2 : anti-vibreur décomposé (corps nu, touche, ressort, 2 vis, écrou X484…) |
| 10 | T544, T545 | T545 D2 : anti-vibreur décomposé idem |

Structure d'un bloc : `OUTIL Txxx` + **ref porteur** (`Z 000 530 725`, `IM020 89 515`…),
puis D1 / D2 avec par logement : Plaquette, Bride, Assise, Vis (+ variantes). **26 photos
d'assemblages** (plaquette montée sur porteur) sont embarquées — ce ne sont **pas** des plans cotés.

### 1.1 Pièges qualité du fichier (à traiter à l'import)

- **Refs à espacement incohérent** : `Z000546 266` vs `Z 000 291 712` vs `Z000  546 845` — la
  normalisation des codes (espaces, tirets) est un PRÉREQUIS du moteur de recherche.
- **Brides sans référence** : « Crochet LARGE » / « Crochet étroit » en texte libre.
- **Alternatives** : « OU Plaquette » (T527/T5211 D2) — un logement peut avoir DEUX variantes
  de montage, le modèle doit le porter.
- **Cellules vides** (Vis T541/542) et **bloc vide en fin de feuille 9** (T550 ? à ne pas inventer).
- **⚠️ Fichier OBSOLÈTE sur certains outils (décision Benjamin)** : aucun outil de ce fichier
  ne sort « validé » par défaut. Statut obligatoire par ligne : **à vérifier / validée** —
  même philosophie que la règle trajet-logement (jamais présenter une correspondance comme
  certaine sans validation).
- **Doublon de fichier** : `Nomenclature_outils,_EMAG (1).xlsx` — même taille, même date ;
  vérifier les md5 avant tout, n'en garder qu'un.

---

## 2. Ce que Benjamin veut au final (l'usage)

1. **Fiche par outil (et logement)** : le plan, la référence de plaquette, les pièces
   détachées avec tous les MABEC associés.
2. **Moteur de recherche bidirectionnel** :
   - je tape un **MABEC plaquette** → fiche article + « outils et logements sur lesquels
     la plaquette est montée » ;
   - je tape une **ref fournisseur EMAG** (`Z000546 266`) → le MABEC et les montages ;
   - je tape une **ref outil** (T511) → sa nomenclature complète et ses porteurs.
3. **Toutes les lignes** : EMAG aujourd'hui (c'est le fichier qu'on a), TONGTAI/PCI et les
   autres dès qu'on a leurs nomenclatures. La structure de données ne doit rien présumer
   d'EMAG.

## 3. Décisions DÉJÀ VERROUILLÉES par Benjamin (ne pas rouvrir)

| # | Décision |
|---|---|
| D1 | Le nom : **« la Boîte à Fernand »** |
| D2 | **Plans d'abord, photos optionnelles** (les 26 photos ne sont pas des plans) |
| D3 | Le fichier 2020 est **obsolète sur certains outils** → vérification outil par outil avant tout usage comme vérité ; statut « à vérifier / validée » obligatoire |
| D4 | Les **MABEC des pièces détachées sont remplis par Matis au fil de l'eau** — la v1 démarre sur les refs EMAG, colonne MABEC progressivement complétée |
| D5 | **Pas une nouvelle feature** : extension des surfaces existantes (fiche logement, palette Ctrl+K, Carte Atelier, catalogue) |
| D6 | **Toutes les lignes**, pas qu'EMAG — modèle machine-agnostique |

---

## 4. Le principe retenu : greffer sur l'existant

### 4.1 Trois surfaces existantes, aucune nouvelle

1. **Fiche logement** → un bloc replié « Pièces détachées » (assise, vis, bride, cartouche,
   anti-vibreur…) : Fernand ouvre le logement et voit quoi commander. Consultation, replié
   par défaut (règle « la configuration nait repliée »).
2. **Palette Ctrl+K** → la nomenclature entre dans `construireIndexRecherche()` : taper un
   MABEC ou une ref EMAG tombe sur la fiche article qui liste « montée sur T511 D1, T513 D2… »,
   cliquable. Même réflexe que pour chercher un essai — zéro écran nouveau.
3. **Carte Atelier** → la tuile machine ouvre la liste de ses outils avec leurs porteurs ;
   le plan s'ouvre depuis là, comme les plans de scénario aujourd'hui.

### 4.2 Une seule donnée neuve : l'extension du catalogue

Aujourd'hui le catalogue ne connaît que les plaquettes. Proposition :

- **`articles` étendu** : `{ refFournisseur, mabec (à compléter), type: plaquette|assise|vis|bride|cartouche|anti-vibreur|porteur, libelle, prix? }` — les plaquettes existantes gardent leur forme actuelle, les détachées s'ajoutent avec `mabec: ""` au départ ;
- **`montages`** : `{ machine, outil (Txxx), refPorteur, logement (D1/D2), role, articleRef, variante? }` — porte les alternatives (« OU plaquette OU cartouche ») ;
- **machine-agnostique** : `machine` est un identifiant libre (EMAG, TONGTAI…) — la nomenclature d'une nouvelle ligne est un jeu de données de plus, pas un changement de modèle.

### 4.3 La recherche devient triviale

Deux tables + index normalisé → les trois sens de recherche (MABEC → montages, ref fournisseur
→ MABEC/montages, outil → nomenclature) sont des filtres sur `montages`. Le MABEC d'une
plaquette du catalogue existant se raccroche à `montages` par la même clé.

---

## 5. Les règles constitutionnelles à respecter (points de vigilance)

- **Consultation ≠ écriture** : les fiches d'essais, scénarios et données métier ne sont PAS
  touchées ; la Boîte à Fernand ne lit que ses propres tables. Aucune pollution de l'export,
  de la synchro cloud ou du filet undo.
- **Le statut « à vérifier / validée » est obligatoire** (D3) — même philosophie que le
  trajet-logement : ne jamais présenter une correspondance comme certaine sans validation.
- **La prod ne bouge que sur la phrase de Benjamin** ; dev se déploie sans aval (rituel connu).
- **Densité, pas réduction** : Fernand doit tout voir sans faire défiler (préférence actée).
- **États vides sur une ligne** : un logement sans MABEC n'est pas un bloc d'erreur, c'est
  une ligne « MABEC à compléter (Matis) ».
- **Sémantique couleur fixe** : à faire = orange, validé = vert ; jamais de rouge pour une
  info neutre.

---

## 6. Points OUVERTS — ce sur quoi les agents sont consultés

| # | Question | Options en lice |
|---|---|---|
| Q1 | **Périmètre v1** : consultation seule (écran/panneau dédié à la nomenclature + greffe des 3 surfaces) ou branchement direct des détachées dans la fiche logement dès la v1 ? | (a) consultation seule d'abord [recommandation Hermes] · (b) branchement immédiat · (c) les deux en deux temps |
| Q2 | **Où vivent les plans** ? Le fichier 2020 n'en a pas (photos seulement). On attend des plans PDF par outil — posés comment ? | (a) attachés par outil dans la Boîte à Fernand, même mécanique que `plan.dataUrl` · (b) attendus de Matis, emplacement prévu sans données fictives [recommandation, cohérent C5] · (c) autre |
| Q3 | **Qui écrit quoi** ? D4 dit « Matis remplit les MABEC au fil de l'eau » — via l'interface de l'app (Matis a déjà le cloud) ou via un fichier qu'on réimporte ? | (a) saisie directe dans l'app par Matis [recommandation — un MABEC = un article = une écriture] · (b) réimport de fichier · (c) les deux |
| Q4 | **La vérification d'obsolescence (D3)** : comment la mener ? | (a) croisement automatique avec les outils réellement utilisés dans le suivi + liste de contrôle outil par outil pour Fernand/Benjamin [recommandation] · (b) liste Matis avant tout travail · (c) on importe tout avec statut « à vérifier » et on valide à l'usage |
| Q5 | **Les alternatives « OU plaquette OU cartouche »** : un logement à deux variantes de montage — affichage et recherche | (a) variante explicite avec badge [recommandation] · (b) deux montages distincts |
| Q6 | **Les brides en texte libre** (« Crochet LARGE » sans ref) : article sans ref fournisseur ? | (a) article textuel sans ref, MABEC complété plus tard [recommandation] · (b) hors v1 |
| Q7 | **Le prix des détachées** : dans la fiche article ? | (a) colonne prix optionnelle vide au départ [recommandation] · (b) hors périmètre |

---

## 7. Ce qui est demandé à chaque agent

1. Un avis **question par question** sur §6 (Q1–Q7), avec le numéro.
2. Toute ** erreur de conception** vue dans §4 (modèle `articles`/`montages`, greffe sur les
   3 surfaces) — argumentée, pas de préférence esthétique nue.
3. Les **pièges spécifiques au monolithe** que ce chantier risque de déclencher (index de
   recherche reconstruit, taille du fichier embarqué, build `fail-loud`, littéraux gardés).
4. Aucun code : ce tour est une discussion. L'implémentation ne démarrera qu'après le
   verdict de Benjamin sur les réponses.

**Rappel du contexte de données** : le fichier source est sur
`Desktop\Stellantis_SeptFons\archives Ceramtec\` ; les décisions verrouillées sont aussi
consignées dans `TODO_SUIVI_SEPT_FONS.md` (section « La Boîte à Fernand »).
