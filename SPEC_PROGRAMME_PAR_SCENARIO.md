# SPEC — « Programme par scénario » : suivre le programme et ses versions depuis chaque scénario

Demande Benjamin (09/12/2026) : « la possibilité d'ajouter un programme par scénario pour bien
suivre les détails de chaque scénario et avoir un historique ».

## 0. Ce qui existe DÉJÀ (vérifié au code 4.184.2 — la moitié du mécanisme est en place)

- Les **programmes CN sont accrochés à l'OP** : `op.programmes = [{ id, nom, versions[] }]`
  (section « Programmes » de la fiche OP, `programmesSectionHTML`, injection via
  `pgAjouterFichiers`/`pgTrouverParNom`). Chaque **version** porte une date de mise
  en machine ; `pgVersionEnMachineADate(prog, date)` résout la version active à une date.
- Chaque **essai** d'un scénario porte un champ texte `programme` (et `programmeGauche` /
  `programmeDroit` sur EMAG 1) avec datalist des programmes de l'OP. La fiche essai rend
  déjà un lien résolu : nom → `pgTrouverParNom` → version en machine **à la date de l'essai**.
- Conclusion : la donnée et l'historique existent au niveau OP/essai. Ce qui manque est
  la **vue scénario** : aujourd'hui il faut ouvrir chaque essai pour retrouver « quel
  programme, quelle version, quand ».

## 1. Décisions prises (assumées par l'agent — questions posées à Benjamin le 09/12,
sans réponse avant expiration ; chaque décision est inversable d'un mot)

- **D1 — Agrégation automatique, zéro saisie** : un bloc « Programmes & versions » dans la
  fiche scénario liste les programmes référencés par les essais du scénario. Pas de
  désignation manuelle « programme courant du scénario » en v1 (rejetée pour l'instant :
  elle créerait un champ à saisir et une migration pour rien).
- **D2 — L'historique = la chronologie versions × essais** : pour chaque programme du
  scénario, chaque essai est posé sur la frise avec la version en machine à sa date. Le
  « résultat par version » se lit en ouvrant l'essai (rebut, observations y vivent déjà) —
  pas de nouveau champ de résultat en v1.
- **D3 — Référence seule, jamais de copie du texte CN** : le texte du programme reste dans
  la section Programmes de l'OP (une seule source). Le scénario porte le nom + la version
  + un lien.

## 2. Conception de la greffe (aucune donnée nouvelle, aucune migration, aucune clé shard)

- **Surface** : fiche scénario (le template qui rend les essais ; repère `ctxVide` à
  re-mesurer), un bloc « Programmes & versions » rendu à partir des essais existants.
- **Agrégation (fonction pure, testable hors DOM)** : collecter les noms cités par les
  essais du scénario (`essai.programme`, ou `programmeGauche` + `programmeDroit` si
  `sc.emag1`), dédupliquer, résoudre chaque nom via `pgTrouverParNom(op, nom)` sur l'OP
  du scénario. Une fonction `programmesDuScenario(sc, op) → [{ prog|null, nom, essais[] }]`.
- **Rendu par programme** : nom (tel que saisi), nombre d'essais qui le citent, puis
  les essais triés par date : date (ou « sans date »), libellé de l'essai, **version en
  machine à cette date** (`pgVersionEnMachineADate`) avec « en machine depuis le JJ/MM/AA »
  ou « aucune version en machine à cette date », lien « Voir » vers la version dans la
  section Programmes de l'OP (liaison par le rail : bascule avant → bouton existant, cf.
  règle « une porte de navigation passe par le rail »).
- **Noms inconnus de l'OP** (texte libre hors datalist) : ligne « programme non connu de
  l'OP » sans lien, jamais de crash.
- **Vide** : une ligne (« Aucun programme référencé par les essais de ce scénario ») —
  les états vides tiennent sur une ligne.
- **Vocabulaire** : « programme » = le mot de l'atelier (déjà utilisé dans les fiches
  essai) ; ne pas afficher « porteur », « shard », « OP » inutilement.

## 3. Portes harnais exigées (casse A/B définies, contre-regard asymétrique à site unique)

- **P1** — un essai citant un programme connu fait apparaître le bloc avec la version
  résolue à la date de l'essai. Casse A : rendre le nom brut sans résolution.
- **P2** — deux essais de dates différentes encadrant deux versions → chacun résout SA
  version (avant/pendant/après). Casse A : résoudre toujours la première version du tableau.
- **P3** — EMAG 1 : `programmeGauche` + `programmeDroit` → deux programmes distincts.
- **P4** — nom inconnu de l'OP → ligne sans lien, 0 erreur console.
- **P5** — scénario sans aucun programme cité → message vide d'une ligne, pas de bloc.
- Fixtures : poser les données que les portes filtrent (un programme avec ≥2 versions
  datées, des essais datés) — jamais tester le vide.

## 4. Périmètre exclu (v1)

Désignation manuelle du programme courant du scénario · journal de modifications du
scénario · copie du texte CN dans la fiche · rapport PDF/A4 · tuile · tout nouveau champ
de donnée.

## 5. Coordination et version

- ⚠️ **Le monolithe est MODIFIÉ NON COMMITÉ au 09/12** (chantier Simulateur CPP 4.184.1/4.184.2,
  déjà déployé DEV+PROD mais non commité) : **attendre le commit du tour en vol avant le
  premier patch** — ne jamais patcher par-dessus. Re-mesurer `TOOL_VERSION`, `git status`
  et les ancres (`programmesSectionHTML`, `pgTrouverParNom`, `pgVersionEnMachineADate`,
  template de la fiche scénario, `ctxVide`) au moment du premier patch.
- Version visée : **4.185.0** (fonctionnalité). Déploiement DEV sans aval ; PROD sur la
  phrase de Benjamin seulement.
- Données initiales : aucune.
