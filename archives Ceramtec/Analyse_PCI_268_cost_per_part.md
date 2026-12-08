# PCI 4 · 268 × 12 — étude CeramTec et données du suivi

Analyse interne du 08/12/2026. Le fichier « Copie » est identique octet pour octet au classeur 220124 (SHA-256 292f23b48f48632669887e0697ee953d79b729af116550d36d3ff32ec6297526). Sources : [offre CeramTec](220124_STEP3_PSA%20Septfons_PCI%20TONGTAI-Time%20Study_Cost%20per%20part_%20PGI_DP268x12.xlsx), onglets OP 10, OP 20 et OP 40 ; [export local du suivi du 09/11/2026](../SuiviOptimisation_rev435_20261109-1000.json), PCI 4 / 268x12 / scénarios de référence. L'export est un instantané, les données ultérieures du cloud peuvent différer.

## Comparaison des coûts saisis

### Décomposition exacte de l'écart OP10 — complément Benjamin

Archive : deux SNMX à 300 pièces + une SNMX à 150, prix 6,20 €, huit arêtes ; deux CNMX à 150, prix 6,25 €, quatre arêtes ; une arête de reste valorisée zéro. Somme : 2×6,20/(8×300) + 6,20/(8×150) + 2×6,25/(4×150) = 0,03116667 €/pièce.

Revaloriser exactement ces mêmes lignes payantes au prix actuel de 7,96 €, en conservant les durées et l'arête gratuite, donne 2×7,96/(8×300) + 7,96/(8×150) + 2×7,96/(4×150) = 0,03980000. Effet prix seul : +0,00863333 €/pièce, soit 30,3 % de l'écart total.

Outil actuel : deux SNMX à 150 + deux SNMX à 100 + deux CNMX à 150, toutes à 7,96 €. Somme : 2×7,96/(8×150) + 2×7,96/(8×100) + 2×7,96/(4×150) = 0,05970000. Effet conjoint des durées et de l'organisation des arêtes à prix constant : +0,01990000 €/pièce, soit 69,7 % de l'écart. Total : 0,03116667 + 0,00863333 + 0,01990000 = 0,05970000 (+91,6 %).

Ce pont comptable est exact sans supposer de correspondance physique entre les anciens mouvements et les logements actuels. Il établit pourquoi le CPP saisi augmente : environ 30 % de l'écart vient des prix, 70 % du budget d'arêtes par disque (durées plus faibles et absence de ligne gratuite équivalente). Il ne prouve pas une dégradation réelle de tenue : l'archive est une offre, les 300 pièces et le parcours de réutilisation doivent être validés en atelier. Ne pas attribuer ce dernier bloc à la seule nuance, ni isoler un effet « réutilisation » sans appariement des fonctions.

### Actualisation au 08/12/2026 — où en sommes-nous ?

Demande Benjamin : utiliser les archives pour contrôler nos choix actuels, pas seulement capitaliser leur contenu. Source actualisée : sauvegarde locale `C:/Users/Admin/SeptFons_Backups_local/LATEST_supabase.json.gz`, métadonnée `2026-12-08T18:30:01`, table `sync_shards`, espace `prod`, lignes non supprimées, scénarios PCI 4 / 268x12 marqués `baseline=true` et `statut=serie`. Lecture seule ; aucune donnée DEV mélangée. Les prix, arêtes et charnières de ces références donnent les mêmes CPP que l'export du 09/11. La sauvegarde récente confirme donc les données de référence enregistrées ; elle ne prouve pas qu'elles ont été remesurées en décembre.

| Opération | Archive 2022, €/pièce | Référence outil au 08/12, €/pièce | Écart outil − archive | Lecture |
|---|---:|---:|---:|---|
| OP10 | 0,031167 | 0,059700 | +0,028533 (+91,6 %) | Principal point à examiner : prix plus élevés, durées et parcours d'arêtes différents. |
| OP20 | 0,047292 | 0,043117 | −0,004175 (−8,8 %) | Avantage apparent ; gamme différente et logement T0313 à vérifier physiquement. |
| OP40 | 0,093758 | 0,065706 | −0,028053 (−29,9 %) | Avantage apparent dominé par le nombre d'arêtes valorisées sur les pistes. |
| Total OP10+20+40 | 0,172217 | 0,168522 | −0,003694 (−2,1 %) | Quasi-équilibre des CPP saisis ; pas une preuve de performance industrielle supérieure. |
| OP30 | absente | 0,069504 | non comparable | À exclure du face-à-face historique. |

**Calculs** : pour chaque scénario de référence, somme des prix / (arêtes × charnière) des logements. Archive : T39 OP10 + T41 OP20 + T36 OP40. Exemple piste archive : 7,88/(4×50) = 0,03940 par position ; outil actuel : 9,56/(8×50) = 0,02390. Deux positions donnent 0,07880 contre 0,04780 : −0,03100 €/pièce. Les autres logements OP40 passent ensemble de 0,014958 à 0,017906 (+0,002947). Ainsi, l'avantage OP40 ne démontre PAS une vie supérieure de la nuance actuelle : les deux calculs retiennent 50 pièces ; il vient surtout des huit arêtes comptées au lieu de quatre, à confirmer comme réellement utilisables.

**OP10 est la priorité du diagnostic.** L'archive prévoit deux positions SNMX à 300 pièces et 6,20 €, contre 150 pièces et 7,96 € pour deux positions SNMX actuelles comparables par forme seulement. Leur CPP unitaire passe de 6,20/(8×300) = 0,002583 à 7,96/(8×150) = 0,006633, soit ×2,57. D'autres positions et une réutilisation d'arête à coût zéro diffèrent : ce rapprochement explique un levier potentiel, pas une équivalence de gamme établie. Vérifier si les 300 pièces historiques ont été obtenues en atelier ou simplement proposées, puis apparier surfaces et conditions avant de viser cette durée.

**Ne pas confondre essais et série.** La production sauvegardée contient aussi un essai SL500 F à 0,057406 €/pièce OP40 et deux scénarios de réduction de passes à 0,041806. Ces derniers retiennent 100 pièces par arête et restent `essai`, sans statut série. L'essai du 02/12 est explicitement conclu avec un taux de rejet trop important ; celui du 03/12 prévoit de nouveaux essais avant mise en série. Les économies affichées ne sont donc pas acquises. Le coût de plaquettes seul ne rémunère pas une perte de qualité : chiffrer rebut, durée réellement conforme et temps machine avant décision.

**Verdict à ce stade :** les archives ne prouvent pas que nous faisons fausse route dans le choix des nuances. Elles montrent que l'amélioration globale de CPP reste faible sur le papier et masque un OP10 nettement plus coûteux que l'offre historique. Priorité : confronter les durées OP10 au terrain, vérifier arêtes utilisables et consommation physique OP40, puis qualifier les essais par qualité et coût complet. La gamme historique était une proposition ; la prendre comme objectif à vérifier, pas comme une performance passée démontrée.

Coûts théoriques par pièce, hors corps pour l'export, calculés par prix / (arêtes × charnière) pour chaque logement de référence. L'étude a sa propre gamme et ses propres hypothèses. Les prix de 2022 et de 2026 ne sont pas un devis comparable à périmètre et conditions constants.

| Opération | CeramTec plaquettes €/pièce | Export 2026, logements de référence €/pièce | Lecture |
|---|---:|---:|---|
| OP10 | 0,03117 | 0,05970 | 2022 prévoit notamment 300 pièces sur deux positions et une arête de reste. En 2026, les six logements de l'export sont à 100 ou 150 pièces. |
| OP20 | 0,04729 | 0,04312 | L'export inclut T6203/T0313 à 0,01327 €/pièce, alors que le programme CN consulté ne l'appelle pas. Son utilisation physique reste à confirmer. Sans ce logement le calcul est 0,02985 €/pièce. |
| OP40 | 0,09376 | 0,06571 | Le projet chiffre deux plaquettes de piste à 50 pièces, 4 arêtes et 7,88 €, soit 0,03940 € chacune. L'export chiffre deux positions wiper à 50 pièces, 8 arêtes et 9,56 €, soit 0,02390 € chacune. Le programme et les relevés ultérieurs identifient deux passes successives avec T07 : le nombre physique de plaquettes consommées et leur correspondance avec ces deux lignes du suivi restent à confirmer avant consolidation. |
| OP30 | absente | 0,06950 | L'export inclut deux embouts et deux plaquettes de fraisurage/chanfrein. |

CeramTec affiche 0,17222 €/pièce de plaquettes pour OP10 + OP20 + OP40. L'export donne 0,16852 €/pièce pour ces trois opérations si les logements sont tous comptés comme saisis. Ces totaux sont de périmètres et d'époques différents, avec les deux incertitudes ci-dessus. L'ensemble des quatre opérations de l'export donne 0,23803 €/pièce, calcul brut des lignes renseignées, non un coût réel mesuré. La production annuelle 122 852 et la cible 0,216 € sont celles de cet export, à actualiser avant exploitation. Les « arêtes de reste » du projet à coût zéro supposent une réutilisation effective d'une arête déjà comptabilisée.

## Corps, formules et présentation

Le classeur présente par opération les mouvements, diamètres, Vc, avance, régimes, longueurs, temps et données économiques. Les temps hors coupe sont détaillés puis totalisés. La liste par outil donne référence, durée de vie, nombre d'arêtes et prix. Cette lecture suit le parcours de la pièce et permet de voir immédiatement d'où vient le coût.

Chaque feuille amortit les corps sur 250 000 pièces par formule prix corps / 250 000. OP10 vaut 0,006988 €/pièce et OP20 0,012401 €/pièce. **Correction de contre-vérification du 08/12/2026 :** en OP40, W36 = W18+W24+W27+W28+W29 ; les valeurs enregistrées sont 0,002180 + 0 + 0,002240 + 0,003232 + 0,001064 = **0,008716 €/pièce**. W24 vide vaut zéro dans cette addition. La formule et son cache sont cohérents sur ces valeurs ; le précédent résultat 0,006536 omettait W18. Le total des trois opérations, avec les montants OP10/OP20 ci-dessus, est 0,028105 €/pièce (environ 0,0281). Cela vérifie l'addition, pas l'hypothèse industrielle d'amortissement ni l'ensemble des formules du classeur.

Le total OP10 inclut des temps calculés avec la moyenne de deux régimes alors que le second est vide. Pour la ligne 20, Ø71, avance 0,4 et régime 2 151,95 tr/min, le temps avec un régime constant est 0,627 s alors que la formule mise en cache donne 1,255 s. D'autres lignes analogues existent. Refaire le calcul du projet complet en fonction des mouvements et des hypothèses de passe avant de comparer les écarts fins.

L'OP40 compte une seule ligne de temps pour les deux références de finition piste. Leur simultanéité et la faisabilité de la gamme proposée n'ont pas été démontrées dans l'archive. La gamme actuelle comporte deux passes successives. Le temps de coupe projet 13,22 s et celui du fichier actuel 34,82 s à Vc 400 ne sont ni des cycles complets ni des résultats mesurés. Vc 500 confirmée en machine ultérieurement : à rechronométrer.

## Idées pour le suivi

**Réserve vitesse ajoutée le 08/12/2026 :** le log terrain du 26/11 consigne S = 500 tr/min, tandis que certaines synthèses écrivent Vc = 500 m/min. Ces unités ne sont pas interchangeables. À Ø268, 500 tr/min donne π × 268 × 500 / 1000 = 420,97 m/min. Vérifier G96/G97, plafond broche et diamètre effectif dans la version active du programme avant tout recalcul des temps. Cette revue ne tranche pas la contradiction.

1. **Fiche de synthèse par opération et logement** avec fonction usinée, référence, conditions, charnière, coût par pièce, temps de coupe et source. Le suivi possède déjà les logements, conditions, coût et temps, ainsi que l'agrégation par opération. Étudier une vue de restitution qui les rassemble avant de créer des champs.
2. **Temps auxiliaires mesurés ou estimés**, distincts de la coupe et portant leur source. Le mode cycle détaillé et la notion de temps hors coupe existent déjà. Le calcul du gain ligne doit rester branché au moteur de ligne et au poste limitant, en attendant les décisions opérationnelles en suspens.
3. **Corps et pièces de rechange** : le suivi possède déjà une option de pièces détaillées par outil. Elle saisit nom, référence, prix et charnière et calcule prix / charnière. Un corps à 689 € sur 250 000 pièces peut déjà être saisi pour 0,002756 €/pièce. Étudier une meilleure visibilité des hypothèses et du nombre de corps sans créer un calcul parallèle. [Fonction de calcul](../bilan_economique.html#L9718).
4. **Réutilisation d'arête et traçabilité** : rendre lisible l'affectation d'une arête déjà valorisée à plusieurs mouvements, avec preuve du parcours et sans double compte. Évaluer les capacités existantes et l'intérêt terrain.
5. **Données attendues et provenance** : afficher les périmètres, dates et champs manquants ou incertains, notamment programme absent du poste, valeur théorique, relevé atelier et version machine. Les résultats d'essais au-delà d'un dernier contrôle doivent rester « au moins » et les suggestions rester des suggestions.

Aucun de ces points ne constitue un ordre de développement. Le monolithe est gelé sans feu vert explicite.

## Rappels des analyses précédentes

2020 EMAG 304 × 28, SL506 à 150 pièces : T521 VBH 0,708–0,774 mm, T523 0,316–0,396 mm. Conditions nominales T521 800/0,50 et T523 650/0,80. En 2026 T521 D2 côté 2 800/0,30, côté 1 1500/0,35 ; différence calculée sur T521 D1 + D2 5,67 s. T523 D2 650/0,50 et passe 1,77 s, palier 975 proposé sous validation 5×. Les conditions, surfaces et géométries doivent être appariées avant tout transfert. Charnière T521 D1 2400 dans le classeur : possible coquille, à confirmer. [Synthèse 2020](WZ-126/Analyse.md) · [Données EMAG 2026](../SUPERPOUVOIR/02_donnees_EMAG1_304.md).

L'utilisateur indique que l'approche commerciale de son prédécesseur a conduit à l'attribution de la ligne à Kennametal. C'est son contexte personnel, non vérifié par le classeur. À garder confidentiel et à ne pas attribuer à un document historique.
