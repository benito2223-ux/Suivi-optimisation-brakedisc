# À faire — outil Suivi Sept Fons

Dernière mise à jour : 9 décembre 2026  
Liste de travail à compléter au fil de nos discussions. Une case cochée signifie réalisé et vérifié, pas seulement proposé.

## Idée — « Programme par scénario » : suivre programme + versions depuis chaque scénario (discutée le 9/12, spec prête, non codée)

Demande Benjamin (9/12) : pouvoir ajouter un programme par scénario pour suivre les détails de chaque scénario et avoir un historique. Constat au code : la donnée existe déjà — programmes CN accrochés à l'OP avec **versions datées en machine** (`op.programmes`, `pgVersionEnMachineADate`) et essais qui citent un programme (`essai.programme` / gauche/droit EMAG 1, lien résolu rendu dans la fiche essai). Ce qui manque = la **vue scénario**. Spec auto-contenue : `SPEC_PROGRAMME_PAR_SCENARIO.md` — greffe (bloc « Programmes & versions » dans la fiche scénario, agrégation automatique depuis les essais, chronologie versions × essais, référence seule sans copie du texte CN), 5 portes harnais P1–P5, périmètre v1 exclu (désignation manuelle, journal de modifications, copie CN). Décisions assumées par l'agent (questions posées, sans réponse avant expiration) — inversables d'un mot. ⚠️ Monolithe modifié non commité (Simulateur CPP 4.184.2 en vol) : attendre le commit avant tout patch. Version visée 4.185.0. Reste : Benjamin valide la spec → tour d'implémentation.

## Idée — « La Boîte à Fernand » : moteur de recherche nomenclatures MABEC ↔ outil (discutée le 8/12, cadrée, non codée)

Source : archives CeramTec (`archives Ceramtec/Nomenclature_outils,_EMAG.xlsx`, doc 01360_18_00312 V00, J. Chabanet **2020**) — 10 feuilles, une par machine EMAG (T511→T549 + T5409), blocs « OUTIL Txxx + ref porteur (Z 000…/IM020…) » avec D1/D2 et par logement : Plaquette, Bride (crochet large/étroit, 671, 965…), Assise, Vis, Cartouche, Anti-vibreur (corps nu, touche, ressort, vis, écrou) + 26 photos d'assemblages. Les refs Z000…/IM020… sont les **refs fournisseur EMAG** ; le MABEC, lui, vient de Sept Fons.

Décisions Benjamin (8/12) :
- L'option s'appelle **« la Boîte à Fernand »** — Fernand s'occupe du CGO à Sept Fons (centre de gestion des outils) : il répare, remplace, envoie les demandes d'achat et passe les outils au banc de pré-réglage.
- **Plans d'abord, photos optionnelles** (les 26 photos du fichier ne sont pas des plans cotés).
- ⚠️ **Le fichier est OBSOLÈTE sur certains outils** (2020) : vérifier outil par outil avant de l'ériger en vérité — aucune donnée importée ne sort sans statut « à vérifier / validée ».
- **Les MABEC des pièces détachées sont remplis par Matis au fil de l'eau** : la v1 démarre sur les refs EMAG, colonne MABEC à compléter progressivement.

Avis Timon (8/12, `Hermes Version/AVIS_BOITE_A_FERNAND_Timon_2026-12-08.md`) : **GO conditionnel (v1 frugale), NO-GO si tout d'un bloc** — isolation stricte (structure séparée du tableau `catalogue`, shard cloud `k:` dédié, plans via `§pj§` jamais en base64), v1a = onglet dans `#cataloguePanel` + Ctrl+K + Carte, v1b (fiche logement + plans) seulement après usage réel validé. Synthèse consolidée : `Hermes Version/SYNTHESE_BOITE_A_FERNAND_2026-12-08.md` — reste à trancher par Benjamin : calendrier v1a/v1b vs chantiers OP10/PCI, plans (§pj§ sans données fictives), validateur (Fernand seul ou avec Matis).

Tranchages Benjamin (8/12, tour 2) :
- **D7 — Pas d'import en bloc du fichier 2020, jamais** : on n'importe QUE les références validées du dossier Drive « Plans Outils » ; le reste se complète à la main par Matis. (Répond à la question obsolescence : le fichier 2020 reste une référence de lecture, pas une source d'import.)
- **D8 — Accès** : rien de spécial pour l'instant (Matis est le seul utilisateur réel de la prod) ; « la Boîte à Fernand » est un clin d'œil, Fernand n'y accède pas encore. Validation `a_verifier → validee` = Matis (+ Benjamin).
- **D9 — Calendrier** : v1a au prochain tour dès que Benjamin valide la spec.
- **D10 — Amorce de données (dossier Drive « Plans Outils »)** : ~10 plans, 3 lignes — racine EMAG : 5 plans porteurs (T541, T542, T548, T549, `Z000544226` partagé T413/T513/T546 — valide le rattachement du plan au PORTEUR) ; HESSAPP : sous-dossier « Kenna finition », 2 plans Kennametal NXD (`63262715_nxd_000~00_S01`, `63262375_nxd_000~01_S01`) ; PCI : `T6401.pdf` (TONGTAI). Noms de fichiers incohérents (numéro de dessin, ref porteur, outil, marque) → **attachement du plan à l'outil/porteur MANUEL par Matis, jamais un parsage automatique du nom de fichier**.
- Point pratique à régler avant l'implémentation : copier le dossier Drive en local (ou demander à Benjamin) — les PDFs devront être chargés dans l'app via `§pj§` au moment de la démo.

Spec v1a écrite (8/12) : `Hermes Version/DEMANDE_V1A_BOITE_A_FERNAND_A_ZCODE.md` — ancrée sur le code vérifié (4.182.0, ancres L2756/6050/14630/29456/16010…, dev locale derrière origin/dev de 5 → pull obligatoire), 6 portes harnais P1–P6 définies avec casse A/B, seed joint : `Hermes Version/SEED_NOMENCLATURE_BOITE_A_FERNAND_v1.json` (8 outils EMAG/HESSAPP/PCI, tous `a_verifier`, aucun composant pré-rempli). Version cible 4.183.0 (re-mesurer au premier patch). Reste : Benjamin valide la spec → tour d'implémentation.

**RÉALISÉ ET VÉRIFIÉ le 8/12 soir :**
- **DEV 4.183.0 — la Boîte à Fernand v1a est en ligne** (`suivi-optimisation-projet.surge.sh`) pour la démo Matis : onglet dans le panneau catalogue, recherche bidirectionnelle MABEC ↔ ref EMAG ↔ outil (3 écritures d'espacement reconnues), saisie MABEC + validation 1 clic tracée, import JSON/CSV, tuile Carte. 1203 tests 0 échec ×2, portes P1–P6 contre-regardées (6 mutations → 6/6 tombées, restauration md5 identique), recette navigateur 26/26 à 1440 et 390 avec import RÉEL du seed. MD5 servi `0f092977…`. Écarts documentés dans ECHANGES (ré-import conserve la validation locale de Matis — inversable d'un mot).
- **PROD 4.174.3 — skin « Noël 2026 » en ligne** (`suivi-optimisation-septfons.surge.sh`) : vert sapin `#176B38` (contraste identique au bleu, 6,57:1), splash emblème hivernal 3 s min (animation + double filet JS), icônes PWA hivernales, SW `v10-noel`. Harnais tout vert (1096 tests 0 échec), md5 servi `d2270af5…`, 5/5 sensibles 404, DEV inchangée après l'acte. **À retirer en janvier** : tout est balisé `SKIN NOËL 2026` (2 valeurs CSS + porte harnais + SW cache).

**RÉALISÉ ET VÉRIFIÉ (8/12, tour Hermes — v4.183.0 déployée en DEV)** : v1a implémentée selon la spec (onglet « Boîte à Fernand » du panneau Catalogue + Ctrl+K + Carte + imports JSON/CSV + validation Matis + shard `k:nomenclature`), 1203 tests | 0 échec ×2, 6 portes P1–P6 contre-regardées (6/6 mutations détectées, restauration md5), recette navigateur 26/26 (1440 + 390) avec import réel du seed, DEV vérifiée au curl (md5 `0f092977…` identique au dist, sensibles en 404). PROD : rien (4.174.2). Reste pour v1b (après usage réel validé par Matis) : bloc « Pièces détachées » dans la fiche logement, règle de rattachement `(ligne, ref, OP, scénario, outil, logement)`, photos ; les plans du Drive restent à attacher manuellement par Matis (§pj§).

- [x] ~~Vérifier l'obsolescence : croiser les outils/logements de la nomenclature 2020 avec l'état actuel~~ → **traité autrement (D7)** : aucun import du fichier 2020 ; le seed porte uniquement les références validées du dossier Drive, tout naît `a_verifier`.
- [x] Fiche par outil (et logement) : porteur, plan §pj§ attaché manuellement, logements repliés, composants avec rôle/qte/variante/MABEC — livrée dans l'onglet (la v1b la rattachera aussi à la fiche logement de l'app).
- [x] Moteur de recherche bidirectionnel : MABEC ↔ ref fournisseur (formes lisible + compacte : `Z 000 546 266` = `Z000546266`) ↔ outil/porteur/alias, avec « montée sur… » cliquable ; pièces sans ref cherchées au libellé.
- [x] Trancher le périmètre v1 (non répondu) → **tranché par Benjamin le 8/12 (v1a)** : consultation + saisie MABEC + validation dans l'onglet dédié ; branchement sur la fiche logement reporté en v1b.

## À concevoir — visualiser le trajet d'un logement

- [ ] Permettre de rattacher le layout PDF à la bonne opération (une seule source par OP, sans copier le PDF entier pour chaque logement).
- [ ] Associer à chaque logement la page, une zone du dessin et son ou ses repères ; afficher l'extrait dans la fiche de ce logement avec sa fonction en français simple.
- [ ] Rendre la vignette lisible et agrandissable ; garder un accès au PDF complet.
- [ ] Prévoir le cas de plusieurs trajets par logement et celui d'un document ou d'une correspondance non disponible.
- [ ] Indiquer la source, la date/version du layout et le statut de la correspondance : à vérifier ou validée. Ne jamais identifier automatiquement une trajectoire comme certaine sans validation.
- [ ] Vérifier que les fichiers et extraits sont accessibles aux utilisateurs concernés sur leurs différents postes, et conservés lors des exports/restaurations, sans alourdir inutilement les données.
- [ ] Tester sur PCI 4 / 268 : confronter les repères aux logements de l'outil et au programme machine, puis faire valider par Matis avant généralisation.

**Décision à prendre plus tard :** mode de sélection de la zone, stockage/partage et emplacement exact dans la fiche. Pas de développement engagé.

## À investiguer — photos existantes

- [ ] Reprendre le signalement de photos non affichées en production : relever le message exact, distinguer références locales et cloud, retrouver la source des fichiers avant toute modification.
- [ ] Préserver les données existantes ; ne pas annoncer une récupération sans avoir ouvert les images.

## Refonte DEV — état à confirmer avant décision

- [ ] Refaire le point sur les lots de refonte et les tests restants avant toute promotion en production. La DEV et la production sont des versions distinctes : ne pas assimiler correctif commun et promotion de la refonte.
- [ ] Vérifier notamment le point de couverture du filtre « à compléter » signalé lors de la revue du 5 décembre ; déterminer s'il est déjà corrigé avant d'intervenir.
- [ ] Examiner la suite des chantiers et de la navigation/bilans avec Benjamin avant de les planifier.

## Repères — déjà livré, à ne pas rouvrir sans nouveau signalement

- [x] Correctif Matis : collage Marposs ciblé sur le bon essai, date et maintien de l'ouverture de « Plus » ; publié séparément en PROD 4.174.2 et DEV 4.180.1, puis testé en décembre 2026.

## Règles de travail

- Discuter et valider la solution avant développement lorsque le besoin ou l'ergonomie restent ouverts.
- Préserver les données et le travail en cours ; aucun déploiement sans respecter les autorisations de Benjamin et les règles du projet.
- Ajouter chaque nouvelle idée ici avec son statut ; distinguer bugs confirmés, hypothèses et demandes futures.
