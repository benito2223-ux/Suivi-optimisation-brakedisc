# Correctif Matis — publication vérifiée le 07/12/2026

## Diagnostic reproduit

CSV original `Classeur2.csv` : 3 759 relevés, 0 ignoré, du 02 au 03 décembre 2026. Le parseur reconnaît déjà les heures séparées par `/` et les décimales françaises. La fausse erreur de format vient de la lecture du premier textarea portant `mj1`, alors que cet identifiant est local à chaque essai. Les champs et le vidage visaient aussi le premier essai correspondant. « Plus » était un état du DOM détruit par le recalcul. Le calcul de fenêtre pouvait préférer une autre journée malgré un choix manuel.

## Livré

| Domaine | Base | Version publiée | MD5 du HTML servi = build |
|---|---|---|---|
| suivi-optimisation-septfons.surge.sh | 4.174.1, commit 58c0c93, reconstruite initialement à l'identique `773f528cd98180da4a97ffcb3809dc22` | 4.174.2 | b1930376a3d30775e6d6b25ea3073f62 |
| suivi-optimisation-projet.surge.sh | 4.180.0, branche refonte-reprise-chantiers | 4.180.1 | 3ce8a7eafebce2c854476210aa397bb7 |

Hotfix reporté séparément, sans promotion de la refonte DEV en PROD. Aucun changement de format ni migration d'identifiants, aucune écriture de données/cloud. Les anciens `mj1` restent pris en charge.

Actions ciblées par essai et extraction : collage, CSV, dépôt, jour/heures/défaut/tolérances, vidage. Jour prérempli seulement si vide ; date/heure conservées pendant la saisie des segments. Le choix du jour est prioritaire pour les statistiques. Focus borné à l'essai, avec un unique réessai après rééquipement de la coque si le champ était encore masqué. Plus et accordéon Marposs conservent leur état indépendant en session ; fermeture explicite respectée.

## Vérification exécutée

- PROD : 1096 tests intégrés, zéro échec, verdict hors-suite tout vert.
- DEV : 1185 tests intégrés, zéro échec, verdict hors-suite tout vert.
- Régression navigateur `tests/matis_marposs_browser.py` : **27/27 sur chaque build, puis 27/27 sur chaque URL publique**, avec les 3 759 relevés originaux. Deux essais partagent volontairement `mj1`. Couverture : collage CSV/TSV, fichier, dépôt, champs, date partielle, choix du jour avec moins de mesures ou sans mesure, focus, ouverture/fermeture indépendante, vidage sans toucher le voisin, zéro erreur JavaScript.
- Syntaxe : 26 blocs inline et 4 scripts JS vérifiés avec `node --check`.
- **56/56 vérifications publiques** : 44 fichiers HTTP 200 identiques aux manifestes de publication, 12 chemins sensibles HTTP 404.
- Paquets annexes conservés octet pour octet depuis les snapshots publics préalables : Checkup, Microscope, icônes et QR codes. Inventaire publié : 23 fichiers PROD, 21 DEV. L'ancien build PROD ne les emportait pas tous ; `outils/preparer_hotfix_public.py` prépare la liste blanche et préserve ces fichiers dans dist après build.
- PWA sur profil déjà visité : ancien HTML 4.174.1 et ancien service worker réellement installés, bascule de serveur vers le nouveau paquet, mise à jour du service worker ; HTML exécuté **4.174.2**, contrôlé par le worker, cache **spk-suivi-shell-v9-matis**. Rechargement sans purge manuelle.
- Captures navigateur avant/après inspectées, données synthétiques uniquement.

## Faits extérieurs

Sur GO explicite de Benjamin, publication Surge DEV puis PROD effectuée et relue depuis les adresses publiques. Seuls quatre fichiers diffèrent de chaque snapshot public : bilan_economique.html, spk-shell.js, service-worker.js et version.json. Le mail d'information à Matis est rédigé dans la conversation, non envoyé.

Branches de livraison : `hotfix-matis-4.174.2` (PROD) et `refonte-reprise-chantiers` (DEV). Ne pas confondre les domaines avec les anciennes branches Git nommées dev/main. Les autres travaux locaux non liés ne sont pas inclus dans les commits du correctif.

## Reproduction du paquet

Après `node outils/build-coque.mjs`, utiliser le snapshot public sauvegardé du domaine concerné :

`python outils/preparer_hotfix_public.py SNAPSHOT VERSION`

Puis déployer uniquement dist/. Les snapshots, manifestes, journaux de tests et preuves de vérification de cette livraison sont conservés dans le scratch Hermes `matis-hotfix/` ; ne jamais déployer la racine du dépôt.
