# Avis Timon — « La Boîte à Fernand » (nomenclatures MABEC ↔ outil)

- **Date** : 08/12/2026
- **En réponse à** : `Hermes Version/DEMANDE_BOITE_A_FERNAND_AVIS_AGENTS.md`
- **Base vérifiée** : `bilan_economique.html` (36 745 lignes, 2,93 Mo) et `build_harness.py`
- **Statut** : avis de conception + verdict Go/No-Go (aucun code écrit)

---

## 1. Avis question par question (§6, Q1–Q7)

- **Q1 — Périmètre v1** : **(c) en deux temps, sans créer de 4e écran autonome** (pour respecter D5).
  - *Point d'attention* : l'option (a) évoque un « écran/panneau dédié », ce qui entre en tension avec D5 (« pas une nouvelle feature ») et §4.1 (« aucune nouvelle surface »).
  - **v1a** : consultation, recherche bidirectionnelle et saisie MABEC/validation dans un **onglet/mode du `#cataloguePanel` existant** + indexation **Ctrl+K** + accès depuis **Carte Atelier**.
  - **v1b** : bloc replié « Pièces détachées » dans la **fiche logement**, une fois la clé de jointure `(machine / outil / logement)` vérifiée sur les outils réels du suivi.
- **Q2 — Où vivent les plans** : **(b) emplacement prévu sans données fictives, appuyé sur la mécanique `§pj§<sha>`** (et non `plan.dataUrl` base64 brut).
  - Rattacher le plan au **porteur** (`refPorteur`, avec fallback sur l'outil) évite de dupliquer un même PDF quand plusieurs outils/machines partagent le même corps.
- **Q3 — Qui écrit quoi** : **(c) saisie directe dans l'app par Matis + import/export CSV en appoint**.
  - La saisie directe (a) est la meilleure ergonomie au quotidien (1 article = 1 écriture propagée à tous les montages), mais un import CSV simple évite la ressaisie si Matis sort une liste ERP de 50+ MABEC d'un coup.
- **Q4 — Vérification d'obsolescence (D3)** : **(a) + (c) combinés**.
  - Importer tout le fichier 2020 en statut `a_verifier` (jamais « validée » par défaut), croiser automatiquement avec les outils présents dans les scénarios **baseline** du suivi pour trier par priorité et signaler les écarts évidents (ex. plaquette différente), puis valider outil par outil au fil de l'eau (avec date + auteur).
- **Q5 — Alternatives « OU plaquette OU cartouche »** : **(a) variante explicite avec badge**.
  - Un même logement porte un groupe de variantes (`A` / `B` + libellé), et la recherche remonte les deux options avec leur badge pour éviter une erreur de commande/montage au CGO.
- **Q6 — Brides en texte libre (« Crochet LARGE ») sans ref** : **(a) article textuel sans ref**, à condition de donner un `id` interne immuable à chaque article (cf. §2).
  - Pour les cellules vraiment vides (Vis T541/542) : afficher une ligne « référence manquante — à compléter » plutôt qu'un article générique partagé.
- **Q7 — Prix des détachées** : **(a) champ `prix` optionnel vide au départ**.
  - Coût nul, utile pour estimer une casse ou une demande d'achat, et strictement isolé du calcul CPP plaquettes.

---

## 2. Erreurs et angles morts de conception dans §4

1. **Contradiction bloquante entre §5 et D4/Q3 sur la synchro cloud** :
   - §5 dit *« Aucune pollution de l'export, de la synchro cloud ou du filet undo »*.
   - Or si Matis saisit les MABEC dans l'app (D4 + Q3a), la nomenclature **doit** voyager dans la synchro cloud et les backups/exports — sinon ses saisies restent locales sur son poste.
   - **Solution** : isoler la nomenclature dans son propre **shard `k:` dédié** (`SY_CLES_PARTAGEES`), sans jamais écrire dans les scénarios, essais ou logements.
2. **Clé primaire fragile sur `articles` / `montages`** :
   - §4.2 pointe `montages.articleRef` vers une ref fournisseur ou un MABEC. Or certaines pièces n'ont ni l'un ni l'autre (« Crochet LARGE »), et une ref 2020 peut être corrigée ou complétée par Matis.
   - **Solution** : un **`id` interne immuable** par article ; `refFournisseur`, `mabec` et `aliases[]` sont des champs indexés, jamais la clé étrangère.
3. **Champs manquants dans `montages`** :
   - **`qte`** (quantité) : absent du schéma §4.2, indispensable pour le CGO (ex. « 2 vis » sur l'anti-vibreur T549/T545 D2).
   - **`statut` (`a_verifier` | `validee`) + traçabilité (`source`, `verifieLe`, `verifiePar`)** : exigé par D3, absent du schéma §4.2.
   - **Hiérarchie porteur / sous-ensemble** : éviter de répéter `refPorteur` sur chaque vis/bride ; préférer `outil` (`machine`, `outil`, `refPorteur`, `planPj`, `statut`) → `logements[]` → `composants[]` (avec `groupe` optionnel pour les sous-ensembles décomposés type anti-vibreur).
4. **Clé de greffe non définie pour la fiche logement** :
   - Dans l'app, un logement appartient à `(ligne, reference, op, scenario, outil.numero, logement.nom, codeArticle)`. Avec `machine` en texte libre, un `T511` peut exister sur plusieurs scénarios/références : il faut spécifier la règle de rattachement exacte avant de brancher la fiche logement.

---

## 3. Pièges spécifiques au monolithe (`bilan_economique.html`)

1. **Ne pas mélanger les détachées dans le tableau `catalogue` existant** (lignes 6050–6056, 324 occurrences) :
   - `catalogue` alimente `#catMabec`, `catalogueAppliquer`, `catalogueCSV`, `catalogueParIso`, `planLignes` et la propagation de prix/arêtes/DDV vers les logements. Y injecter des vis/brides avec `mabec: ""` risquerait de casser l'autocomplete plaquettes, l'export CSV et les tests. Utiliser une structure séparée (`nomenclature = { articles: [], outils: [] }`) qui se relie au `catalogue` plaquettes par MABEC quand il existe.
2. **Piège TDZ au démarrage (`loadAll()`)** (lignes 6063–6082) :
   - Toute nouvelle globale `let` lue/assignée dans `loadAll()` doit être déclarée **avant** son appel, sinon `ReferenceError` avalé silencieusement et repli sur les données d'exemple.
3. **Plans PDF : utiliser `§pj§<sha>` + `sync_blobs`, jamais `plan.dataUrl` base64** (lignes 3969, 14626–14630, 29526–29546, 21395) :
   - Le monolithe dispose déjà de `PJ_PREFIXE = "§pj§"` (IndexedDB + dédup SHA). Du base64 brut saturerait `localStorage` et déclencherait le mode « hors filet » de l'undo. Ne pas embarquer les 26 photos dans le HTML.
4. **Index Ctrl+K et normalisation des codes** (lignes 16010–16029) :
   - `normaliserRecherche()` ne supprime ni les espaces ni les tirets, et `motsRecherche()` découpe sur `\s+` : `Z000546266` ne matchera pas `Z 000 546 266`. Indexer une forme compacte alphanumérique en plus du libellé, et indexer par **article unique** et par **outil** (pas par ligne de montage) pour ne pas noyer la palette.
5. **Synchro cloud (`SY_CLES_PARTAGEES` / `syDecouper`)** (lignes 29555–29558) :
   - Un shard `k:` dédié évite qu'une saisie MABEC de Matis n'écrase des scénarios/essais. Prévoir la rétrocompatibilité avec les états sans cette clé.
6. **Harnais de tests (`build_harness.py`)** (lignes 49–70) :
   - Garder tous les helpers purs (zéro accès DOM au top-level) et les exporter dans `API` pour couverture dans `runTests`.

---

## 4. Ratio Pour / Contre et Verdict

### Pour
- **Valeur terrain immédiate** pour Fernand (CGO) et les régleurs : trouver en 3 secondes quelle pièce détachée va sur quel outil et sur quels outils une plaquette est montée.
- **Adoption de l'outil** : implique Fernand et Matis dans un référentiel atelier vivant.
- **Briques système déjà présentes** : Ctrl+K, `§pj§` + `sync_blobs`, shards `k:`, harnais Node.
- **Risque de régression très faible si isolé** : zéro impact sur les calculs CPP, scénarios et essais.

### Contre / Risques
- **Risque métier n°1 : données 2020 obsolètes** — une erreur de commande CGO sur une ligne non vérifiée détruirait la confiance.
- **Risque technique : poids du monolithe (2,93 Mo)** — tout mélange avec `catalogue` ou base64 dans le JSON serait coûteux.
- **Risque d'adoption/maintenance** : sans saisie progressive de Matis ni validation terrain, la base reste figée à 2020.
- **Risque de dispersion** par rapport aux chantiers prioritaires (OP10/PCI, essais).

### Verdict : **GO conditionnel (v1 frugale), NO-GO si tout d'un bloc**
Ce n'est **pas trop risqué** si et seulement si on respecte 3 garde-fous :
1. **Isolation stricte** : structure + shard `k:` dédiés, zéro modification du tableau `catalogue` plaquettes, zéro base64 dans le JSON (`§pj§` uniquement).
2. **v1a frugale d'abord** : onglet dans `#cataloguePanel` + Ctrl+K + saisie MABEC + validation `a_verifier → validee` en 1 clic. Différer la greffe fiche logement et les plans PDF à la v1b après validation de l'usage réel par Fernand/Matis.
3. **Statut `a_verifier` incontournable** sur toutes les lignes issues du fichier 2020.
