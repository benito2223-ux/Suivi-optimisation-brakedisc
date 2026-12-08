# Fiche de compatibilité JSON

## PROD 4.174.1 ↔ DEV 4.180.0

**Branche examinée :** `refonte-reprise-chantiers`  
**Commit local :** `d75b517892a94ea448b861b781a18538808bb1d2`  
**Destinataires :** Benjamin et Matis  
**Objet :** savoir quel fichier JSON peut être importé, ce qu’il contient et ce qui peut être perdu entre les deux versions.

## 1. Résumé en une minute

Les deux versions utilisent la même famille de fichiers JSON. La version DEV 4.180.0 sait lire les exports plus anciens de la PROD 4.174.1.

La différence principale n’est pas une rupture de format. C’est la complétude de l’export : la v4.180.0 sait fabriquer un fichier autonome qui contient aussi les pièces jointes et le texte complet des programmes CN.

La règle pratique est donc simple :

- **PROD 4.174.1 → DEV 4.180.0 : compatible et recommandé pour la recette.**
- **DEV 4.180.0 → PROD 4.174.1 : déconseillé**, car la v4.174.1 peut ignorer les champs ajoutés par la v4.180.0.
- **DEV 4.180.0 → DEV 4.180.0 : compatible**, y compris pour un test aller-retour export/import.

Un import JSON est d’abord une opération locale dans le navigateur. Il ne modifie pas Supabase ni la PROD tant qu’une action de synchronisation séparée n’est pas déclenchée.

## 2. Ce que contient le JSON

### 2.1. L’arbre métier

La racine `lignes` contient la structure de suivi :

`Ligne → Référence → OP → Scénario → Essai → Prélèvements`

On y trouve notamment :

- les lignes de production ;
- les références disque ;
- les OP ;
- les scénarios et les outils ;
- les essais ;
- les conditions de coupe et les réglages ;
- les prélèvements et les mesures ;
- les observations, conclusions et statuts ;
- les liens vers les programmes CN ;
- les identifiants stables utilisés par la vue Reprise / Chantiers / Postes.

### 2.2. Les données transversales

La v4.180.0 exporte également les 12 clés partagées du suivi :

`projets`, `responsables`, `backlog`, `specsUsine`, `livraisons`, `catalogue`, `plan`, `conso2025`, `consoReelle`, `planSource`, `consoSemaines`, `planReglages`.

Ces données ne sont pas dans un fichier séparé. Elles voyagent dans le même JSON que l’arbre des essais.

Le fichier conserve aussi des métadonnées utiles :

- `format: 8` ;
- `toolVersion` ;
- `revision` ;
- `exporteLe` ;
- `exportePar` ;
- les identifiants de l’onglet ouvert au moment de l’export.

Les identifiants d’onglet servent seulement à rouvrir le bon emplacement après import. Ils ne changent pas les données métier.

## 3. Différence entre 4.174.1 et 4.180.0

| Sujet | PROD 4.174.1 | DEV 4.180.0 |
|---|---|---|
| Format JSON principal | Format 8, arbre `lignes` | Même format 8 |
| Lecture d’un ancien JSON | Oui pour les formats reconnus | Oui, avec migrations de compatibilité |
| Export complet autonome | Plus limité selon le chemin d’export utilisé | Oui, Lot 0 : arbre + données transversales + PJ + textes CN |
| Pièces jointes | Peuvent rester sous forme de référence | Inlinées dans l’export quand elles sont résolubles |
| Programmes CN | Support présents dans l’arbre, mais contenu pouvant rester dans un blob externe | Texte complet recopié dans le JSON à l’export |
| Données de plan / catalogue / visites | Lisibles si présentes dans le JSON | Exportées avec les 12 clés partagées |
| Essais et statuts | Données historiques conservées | Les anciens essais restent lisibles ; les statuts Lot 1 sont distingués |
| Reprise / Chantiers / Postes | Pas de nouvelle restitution Lot 3 | Navigation par identifiants stables, sans modifier l’arbre |
| Retour vers une version ancienne | Possible en théorie, mais risque de perte de champs inconnus | À éviter pour une donnée de référence |

La v4.180.0 n’a pas supprimé les anciens champs métier. Elle ajoute des champs et des règles de lecture. Un ancien lecteur peut donc ne pas afficher les nouveautés, même si le fichier reste lisible.

## 4. Pièces jointes et photos

Dans la v4.180.0, l’export complet parcourt l’arbre et remplace les références de pièces jointes par leur contenu lorsqu’il peut le résoudre.

Cela concerne notamment :

- une fiche outil ;
- un plan ou document lié à un outil ;
- une image du backlog ;
- une pièce jointe associée à un essai ;
- le texte d’un programme CN.

Le fichier JSON devient alors autonome pour l’import sur un autre navigateur.

Attention : une capture prise dans **Microscope** est une donnée locale du navigateur. Elle n’est pas automatiquement incluse dans le JSON métier ni dans Supabase. Il faut donc la traiter séparément si elle doit être conservée.

## 5. Programmes CN : ce qui change

Un programme CN est stocké comme un programme avec une pile de versions. Chaque version conserve notamment :

- son numéro ;
- son nom de fichier ;
- son statut ;
- sa date ;
- son empreinte `sha` ;
- sa taille et son nombre de lignes ;
- la référence de contenu `contenuRef`.

Le texte peut être stocké séparément, dans un blob identifié par son empreinte. À l’export v4.180.0, le texte est relu puis placé dans le JSON sous `contenu`.

À l’import, la v4.180.0 :

1. relit le texte inline ;
2. recalcule l’empreinte si elle est incohérente ;
3. recrée la référence de contenu ;
4. conserve la version du programme et ses métadonnées.

Cela corrige le problème des exports qui transportaient le lien vers le programme mais pas son texte.

## 6. Compatibilité par sens de circulation

| Fichier source | Destination | Avis | Pourquoi |
|---|---|---|---|
| JSON exporté par PROD 4.174.1 | DEV 4.180.0 | **À utiliser** | La DEV sait migrer l’arbre et compléter sa structure sans changer les identifiants existants. |
| JSON exporté par DEV 4.180.0 | DEV 4.180.0 | **À utiliser pour les essais** | Le même lecteur connaît tous les champs, les PJ, les textes CN et les règles Lot 0–3. |
| JSON exporté par DEV 4.180.0 | PROD 4.174.1 | **À éviter** | La PROD peut ignorer les champs qu’elle ne connaît pas. Le fichier peut être lisible mais incomplet à l’écran. |
| JSON ancien format 5 à 7 | DEV 4.180.0 | **Prévu** | Les migrations existantes remettent l’arbre dans le format commun. |
| JSON incomplet ou tableau de scénarios ancien | DEV 4.180.0 | **Accepté avec limites** | L’application recrée une structure minimale ; les données absentes ne peuvent pas être inventées. |

## 7. Remplacer ou fusionner : conséquence concrète

Lors de l’import, l’application propose deux choix.

### Remplacer

Le contenu entrant devient l’état local de l’application.

- C’est le choix adapté pour reconstruire une copie DEV à partir d’une sauvegarde PROD.
- Les données locales DEV présentes dans le navigateur sont remplacées par le fichier importé.
- Cela ne supprime pas les lignes PROD dans Supabase.
- Il faut exporter ou sauvegarder l’état DEV avant de le faire.

### Fusionner

Le contenu entrant est comparé aux données locales par identifiants.

- Les éléments inconnus sont ajoutés.
- Les éléments déjà connus sont comparés.
- Les conflits sont signalés.
- Pour les essais, la version locale la plus récente ou la version déjà présente peut être conservée selon le cas.
- Les tags de projets et les responsables sont fusionnés sans écraser inutilement le nom ou le pilote local.

La fusion est pratique pour ajouter quelques essais. Elle est moins adaptée pour obtenir une copie exacte de PROD.

## 8. JSON local, synchronisation cloud et espaces PROD / DEV

Il faut distinguer trois niveaux :

1. **Le fichier JSON** : copie locale manipulée par Exporter / Importer.
2. **Le navigateur** : état local chargé après l’import.
3. **Supabase** : synchronisation séparée, avec un même projet et une séparation logique `prod` / `dev`.

La copie actuelle vers DEV a été faite par transaction ciblée sur `espace='dev'`. Les lignes PROD n’ont pas été modifiées.

Les contrôles après copie donnent :

- `sync_shards` : DEV 177, PROD 177 ;
- `sync_textes` : DEV 34, PROD 34 ;
- `sync_historique` : DEV 741, PROD 741 ;
- `sync_blobs` : 34 blobs partagés.

Les blobs partagés expliquent pourquoi une pièce jointe peut être visible dans les deux espaces. Le contenu est dédoublonné par empreinte. Cela ne signifie pas que l’arbre DEV et l’arbre PROD sont écrits ensemble.

## 9. Ce qui n’est pas garanti par un JSON

Le JSON métier ne remplace pas toutes les sauvegardes :

- **Checkup** : données dans des tables séparées, avec logique d’espace distincte ;
- **Microscope** : captures locales du navigateur ;
- **fichiers bruts du dossier `Programmes/`** : copie locale à conserver séparément ;
- **références Storage futures** : le bucket `photos` est actuellement vide, mais un futur objet Storage doit être sauvegardé par une méthode dédiée ;
- **configuration du navigateur** : profil, IndexedDB et localStorage ne sont pas une preuve suffisante à eux seuls.

Pour une contre-vérification, il faut conserver à la fois le JSON, son empreinte et le contexte d’export.

## 10. Procédure recommandée pour Benjamin et Matis

1. Ouvrir uniquement l’adresse DEV : `https://suivi-optimisation-projet.surge.sh`.
2. Vérifier `version.json` = `4.180.0`.
3. Sauvegarder l’état DEV actuel avant tout import.
4. Importer le JSON PROD dans DEV avec **Remplacer** si l’objectif est une copie fidèle.
5. Vérifier les compteurs avant de modifier quoi que ce soit.
6. Vérifier concrètement : DV356, ses essais, ses prélèvements, une pièce jointe, un programme CN, le catalogue et les comptes rendus de visite.
7. Exporter ensuite la DEV et réimporter ce fichier dans un navigateur de test pour vérifier l’aller-retour.
8. Ne jamais importer un fichier de recette dans la PROD.
9. Ne pas déclencher de synchronisation depuis la PROD pendant la recette.

## 11. Résultats de validation disponibles

La compatibilité a été vérifiée par les tests du dépôt :

- Lot 0 restauration / export complet : **21/21** ;
- Lot 1 essais et statuts : **141/141** ;
- Checkup : **33/33** ;
- Lot 3 modèle hiérarchique : **33/33** ;
- Lot 3 écran et navigation : **35/35** ;
- harnais complet : **1185 tests, 0 échec, deux passages**.

Le contrôle Lot 0 vérifie notamment que l’export contient les clés partagées, les pièces jointes et le texte complet d’un programme CN, puis que l’aller-retour conserve les compteurs et les invariants.

## 12. Références locales

- Fiche détaillée : `FICHE_COMPATIBILITE_JSON_4.174.1_4.180.0.md`
- Recap général : `RECAP_REFONTE_REPRISE_4.180.0.md`
- Archive de revue : `REVUE_4.180.0_refonte-reprise-chantiers.zip`
- Sauvegarde PROD : `C:\Users\Admin\SeptFons_Backups_local\supabase_2026-12-03_1230.json.gz`
- Sauvegarde DEV avant import : `C:\Users\Admin\SeptFons_Backups_local\DEV_PREIMPORT_2026-12-03_1915_from_full_snapshot.json.gz`

**Conclusion :** pour la recette avec Matis, le sens sûr est **PROD 4.174.1 → DEV 4.180.0**. La DEV est la version de lecture la plus complète. La PROD reste la référence et ne doit pas recevoir les fichiers produits pendant les essais.
