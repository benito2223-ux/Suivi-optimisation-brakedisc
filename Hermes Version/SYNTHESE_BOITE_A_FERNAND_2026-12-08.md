# Synthèse consolidée — « La Boîte à Fernand » (Hermes, après avis Timon)

- **Date** : 08/12/2026
- **Intègre** : `DEMANDE_BOITE_A_FERNAND_AVIS_AGENTS.md` (Hermes) + `AVIS_BOITE_A_FERNAND_Timon_2026-12-08.md` (Timon)
- **Statut** : synthèse de conception pour décision Benjamin — aucun code écrit

---

## 1. Verdict d'ensemble (Timon) — accepté tel quel

**GO conditionnel (v1 frugale), NO-GO si tout d'un bloc.** Trois garde-fous :
1. **Isolation stricte** : structure dédiée + shard cloud `k:` dédié, zéro modification du
   tableau `catalogue` plaquettes, zéro base64 dans les données (`§pj§` uniquement).
2. **v1a frugale d'abord**, v1b seulement après usage réel validé par Fernand/Matis.
3. **Statut `a_verifier` incontournable** sur toutes les lignes issues du fichier 2020.

## 2. Corrections acceptées à ma synthèse initiale (4 failles)

| # | Ma synthèse disait | Timon a raison de corriger | Consolidé |
|---|---|---|---|
| C1 | « Extension du catalogue » (les détachées dans `articles` à côté des plaquettes) | `catalogue` alimente `#catMabec`, les exports, la propagation prix/arêtes/DDV (324 occurrences) : y injecter des vis/brides `mabec: ""` casse l'autocomplete et les tests | **Structure séparée** `nomenclature = { articles, outils }`, reliée au catalogue plaquettes par MABEC quand il existe |
| C2 | « La nomenclature ne touche ni export ni synchro cloud » (§5) | Contradiction avec D4 : si Matis saisit les MABEC dans l'app, la nomenclature DOIT voyager dans le cloud — sinon ses saisies restent sur son poste | **Shard `k:` dédié** dans `SY_CLES_PARTAGEES`, rétrocompatible avec les états sans cette clé ; jamais d'écriture dans scénarios/essais/logements |
| C3 | Clé étrangère `montages.articleRef` = ref fournisseur ou MABEC | Des pièces n'ont NI l'un NI l'autre (« Crochet LARGE »), et une ref 2020 peut être corrigée par Matis | **`id` interne immuable** par article ; `refFournisseur`, `mabec`, `aliases[]` = champs indexés, jamais la clé |
| C4 | Plans via `plan.dataUrl` (comme les scénarios) | Base64 brut sature `localStorage` et déclenche le mode « hors filet » de l'undo | **`§pj§<sha>` + `sync_blobs`** (mécanique pièces jointes existante), plan rattaché au **porteur** (fallback outil) pour ne pas dupliquer le PDF entre outils/machines |

## 3. Le modèle de données consolidé (hiérarchie Timon + champs manquants)

```
nomenclature = {
  articles: [{ id (immuable), refFournisseur, mabec, aliases[], type, libelle, prix? (vide au départ) }],
  outils:   [{ machine, outil, refPorteur, planPj (§pj§), statut,
               logements: [{ nom (D1/D2), statut,
                             composants: [{ articleId, role, qte, statut,
                                            groupe? (sous-ensembles type anti-vibreur),
                                            variante? (alternative A/B « OU plaquette OU cartouche »),
                                            source, verifieLe, verifiePar }] }] }]
}
```

Champs exigés par D3 et manquants dans ma première version : **`qte`** (ex. « 2 vis » sur
l'anti-vibreur T549/T545 D2), **`statut`** (`a_verifier` | `validee`) et la **traçabilité**
(`source`, `verifieLe`, `verifiePar`). Alternatives de montage : **variante explicite avec
badge** (groupe A/B) — la recherche remonte les deux options, jamais une ambiguïté de commande
au CGO. Cellules réellement vides (Vis T541/542) : ligne « référence manquante — à compléter »,
pas d'article générique partagé.

## 4. Le plan de livraison en deux temps (v1a → v1b)

**v1a — frugale, sans nouvelle surface (D5 respecté)** :
- un **onglet/mode dans le `#cataloguePanel` existant** : consultation, recherche
  bidirectionnelle, saisie MABEC et validation `a_verifier → validee` en 1 clic (avec date+auteur) ;
- **Ctrl+K** : indexation par **article unique et par outil** (pas par ligne de montage, sinon
  la palette se noie) — avec une **forme compacte alphanumérique** : `normaliserRecherche()`
  ne supprime ni espaces ni tirets, donc `Z000546266` ne matcherait pas `Z 000 546 266` sans ça ;
- **Carte Atelier** : accès nomenclature depuis la tuile machine ;
- import initial du fichier 2020, tout en `a_verifier`, croisement automatique avec les
  outils des scénarios **baseline** du suivi pour trier par priorité et signaler les écarts
  évidents (Q4 = (a)+(c) combinés) ;
- **CSV en appoint** pour la saisie Matis (Q3 = (c)) : la saisie directe dans l'app au
  quotidien, un import CSV quand Matis sort une liste ERP de 50+ MABEC d'un coup.

**v1b — seulement après usage réel validé par Fernand/Matis** :
- bloc replié « Pièces détachées » dans la **fiche logement** — condition préalable : définir
  la **règle de rattachement exacte** (dans l'app, un logement vit dans
  `(ligne, reference, op, scenario, outil.numero, logement.nom, codeArticle)` ; un `T511`
  texte libre peut exister sur plusieurs scénarios/références) ;
- plans PDF par porteur via `§pj§`, photos optionnelles (D2).

## 5. Pièges du monolithe à ne pas déclencher (liste Timon, retenue telle quelle)

- `catalogue` : ne pas y toucher (voir C1).
- **TDZ dans `loadAll()`** : toute nouvelle globale `let` lue là doit être déclarée avant
  l'appel — sinon `ReferenceError` avalé silencieusement, repli sur les données d'exemple.
- **Ne pas embarquer les 26 photos dans le HTML** (poids du monolithe : 2,93 Mo).
- **Harnais** : helpers purs (zéro DOM au top-level), exportés dans `API` pour `runTests`.
- Tests : couvrir l'autocomplete plaquettes (non pollué) et le shard `k:` rétrocompatible.

## 6. Risques cités (ratio Timon) — acceptés et intégrés au plan

| Risque | Parade déjà dans le plan |
|---|---|
| Données 2020 obsolètes → erreur de commande CGO, confiance détruite | statut `a_verifier` + validation outil par outil + traçabilité |
| Poids du monolithe | structure séparée, `§pj§`, pas de base64 |
| Base figée à 2020 sans saisie progressive | Matis saisit dans l'app + CSV appoint (Q3c) |
| Dispersion vs chantiers prioritaires (OP10/PCI, essais) | v1a frugale bornée : un onglet, pas un écran |

## 7. Décisions de Benjamin (tour 2, 8/12) — le tranchage est fait

1. **Plan en deux temps validé**, et **D7 : jamais d'import en bloc du fichier 2020** —
   on n'importe QUE les références validées du dossier Drive « Plans Outils » de Benjamin ;
   le reste se complète à la main par Matis. Le fichier 2020 reste une référence de
   lecture pour vérifier une ref, pas une source d'import.
2. **Q2 plans confirmé (b)** : emplacement prévu sans données fictives, appuyé sur `§pj§`.
3. **Accès (D8)** : rien de spécial pour l'instant — Matis est le seul utilisateur réel de
   la prod ; « la Boîte à Fernand » est un clin d'œil, Fernand n'y accède pas encore.
   Validation `a_verifier → validee` = Matis (+ Benjamin).
4. **Calendrier (D9)** : v1a au prochain tour dès que Benjamin valide cette spec.

### 7.1 Amorce de données réelle (D10) — dossier Drive « Plans Outils »

~10 plans, 3 lignes, inventoriés le 8/12 dans le volet Drive de Benjamin :

| Ligne | Contenu |
|---|---|
| EMAG (racine) | 5 plans porteurs : T541, T542, T548, T549, et `Z000544226` **partagé entre T413/T513/T546** — confirme le rattachement du plan au PORTEUR (choix Timon §2) |
| HESSAPP | sous-dossier « Kenna finition » : 2 plans Kennametal NXD (`63262715_nxd_000~00_S01`, `63262375_nxd_000~01_S01`) |
| PCI | `T6401.pdf` (TONGTAI) |

Les noms de fichiers sont incohérents (numéro de dessin EMAG, ref porteur, outil, marque) :
**l'attachement du plan à l'outil/porteur est MANUEL par Matis — jamais un parsage
automatique du nom de fichier.**

**Point pratique restant (non bloquant pour la spec)** : copier le dossier Drive en local —
les PDFs devront être chargés dans l'app via `§pj§` au moment de la démo.
