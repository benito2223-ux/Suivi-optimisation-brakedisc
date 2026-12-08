# Plan de visite à proposer à Matis — décembre 2026

Révision du 07/12 après précisions de Benjamin. Remplace le premier plan centré sur les essais SL500 en finition.
Dates à confirmer : en 2026 les 8/9 décembre sont mardi/mercredi ; mercredi/jeudi = 9/10. Organisation en J1/J2.

## Ce que je propose à Matis

« La commande des 3 500 plaquettes de finition nous permet d'avancer sur l'approvisionnement pendant la rupture Kennametal. Pour cette visite, je te propose surtout de chercher du temps sur d'autres postes à partir de ce qui fonctionne déjà sur le T521. On commence par le T523 sur le 304, puis on regarde dans les programmes quelles autres passes peuvent recevoir la même démarche. Et on garde un moment sur PCI4 pour discuter de la gamme de finition et de la possibilité de supprimer une passe. »

## Point commercial acquis

- **Matis a commandé 3 500 SNGN 090408 Z050, wiper 0,5 mm**, identiques à la géométrie de finition Kennametal actuelle selon Benjamin ; Kennametal est en rupture de stock.
- Prix vendu confirmé par Benjamin : **8,90 €/plaquette**. Sur 3500 plaquettes : **31150 €**, contre33460 € à9,56 € pour la référence Kennametal ; **2310 € économisés (−6,90 %)** à quantité identique. Benjamin souhaite transformer ce dépannage en conversion durable. Nuance SPK et délai restent à compléter, sans les déduire du code Z050.
- **Essais de conversion finition en pause pour l'instant**, notamment le duel SL500 F R1,6 / KY3500 wiper. La discussion procédé et qualité reste ouverte sur PCI4.

## Récapitulatif utile pour la visite

| Travail déjà fait | Où nous en sommes | Suite utile |
|---|---|---|
| T521 EMAG1 / 304 OP20 à Vc1500 | Recette déclarée répétable en production ; D1+D2 : 10,50→4,83 s de coupe, soit **5,67 s sur le côté lent** si encore à l'ancien réglage. f D2 a aussi changé 0,30→0,35 | Vérifier si le côté lent a déjà été aligné ; si non, appliquer la recette avec les régleurs et suivre les premières charnières |
| Préparation SuperPouvoir du 30/11 | Premier essai fixé : **T523 D2**, Benjamin au premier passage, Matis en relais | Exécuter le palier prévu et documenter usure/qualité/temps réel |
| Programmes CN 304/356 EMAG et 268 PCI4 | Temps et écarts disponibles ; ce sont des temps de coupe, pas les cycles de ligne | Chercher les opérations pénalisantes, puis qualifier les passes réelles et le gain sur le goulot |
| Finition SL500 EMAG | Résultats encourageants à 50 pièces ; tenue variable suivant lot et ligne | Capital conservé ; pas de nouveau comparatif prioritaire pendant cette visite |
| PCI4 / 268 finition | SL500 a atteint la charnière150 mais n'a pas supprimé la bavure ; OP40 comporte deux passes successives | Discuter répartition de la surépaisseur et sortie du T6401 |
| HESSAPP finition | Essai SL500 moins favorable que le wiper | Pas de relance pendant cette visite |

## J1 — priorité temps gagné

### 1. Point atelier, 30 min

Confirmer les références effectivement produites, l'état des actions T521, le poste goulot et les cycles sans attente par OP. Vérifier les programmes actifs, les plaquettes réellement montées et la fiche broche. Sélectionner une seule nouvelle cible pour le premier passage.

### 2. EMAG1 / 304 OP20 : le T521, si l'action reste à faire

Passer le côté lent à la recette déjà utilisée côté rapide, après vérification de l'équivalence des montages et des conditions. **Gain de coupe attendu : 5,67 s sur le côté lent**, D1 et D2 compris. Il s'agit du transfert d'une recette, pas d'un nouvel essai isolant l'effet de Vc. Mesurer cycle OP et usure aux premières charnières.

### 3. Premier nouvel essai : T523 D2

- État de départ documenté : SL506 CNMX, Vc650, f0,50, temps de coupe1,77 s par côté. Vérifier en machine et relever la profondeur de passe.
- Témoin à650, puis **975 m/min**, avance et profondeur inchangées. Même lot de pièces et plaquettes ; suivre les arêtes jusqu'à une quantité comparable.
- **Gain théorique au premier palier : environ0,59 s par côté** ; vers le plafond actuel, environ0,82 s par côté. Gains de coupe à chronométrer ; le débit dépend du côté/poste limitant.
- ÀØ137,74 et LIMS2800, plafond calculé **environ1212 m/min**. La fiche du30/11 arrondissait à1214. Un relèvement à3000 donnerait environ1298, seulement après validation site de la broche en continu et du programme.
- Photos et usure aux quantités convenues, contrôle qualité, charge et vitesse réelle. Arrêter en cas de vibration, dérive qualité ou usure anormale selon les critères atelier convenus.
- Ne pas additionner les gains des paliers : ce sont des alternatives sur la même passe. Les secondes économisées sur deux côtés parallèles ne se somment pas pour calculer le débit.

## J2 — élargir à d'autres postes et discuter PCI4

### 4. Utiliser l'Excel pour trouver la prochaine opération

Le classeur interne `SUPERPOUVOIR/RECAP_VISITE_SUPERPOUVOIR_DECEMBRE_2026.xlsx` inventorie **60 postes/logements** issus des récapitulatifs CN et du dossier304. Cinq onglets : priorités, inventaireCN, règles internes, discussionPCI4 et relevés terrain.

**L'objectif est de sélectionner des passes applicables dans les opérations chronophages**, pas de doubler globalement leur vitesse. Pour chaque poste, vérifier nuance/matière, fonction ébauche ou finition, découpage des engagements, temps entre engagements, régime et plafond broche, puis gain sur le chemin critique. Les temps cumulés des Excel ne prouvent pas la durée continue.

- **PCI4 OP10 T6101/T0101 :1,65 s, T6101/T0111 :1,90 s**, et T6105/T0515 :0,75 s : premiers postes courts à qualifier. Nuance réelle et relaxation inconnues ; certains sont déjà limités par G50. Aucune éligibilité acquise.
- **356 EMAG1/2, OP20 T529** : temps cumulés7,64/10,3 s, intéressants économiquement mais à décomposer avant décision. Si la coupe est longue et continue, ne pas appliquer la démarche passe courte.
- **356 OP10 ébauche piste** :22,69 s EMAG1 contre11,1 s EMAG2 ; forte différence, mais pas un candidat SuperPouvoir démontré. Vérifier l'outil réel : le récap CN mentionne CBN, d'autres documents céramique. La comparaison de procédés reste distincte.
- T527 et T525 en gorge ne sont pas retenus pour ce premier élargissement. Le T527 D2 reste une ancienne option de bornage, conditionnelle, à réexaminer seulement après le T523 et clarification de sa fonction.
- OP40, finition, perçage, CBN/carbure et régimes hors domaine restent exclus du SuperPouvoir.

Tout nouveau poste sans données suffisantes reste « à qualifier ». Les critères détaillés et hypothèses internes ne sont pas destinés au client ; n'envoyer que les réglages et résultats de l'essai retenu.

### 5. PCI4 / 268 : continuer la discussion finition, avec le wiper

**Sujet prioritaire : supprimer une passe plutôt que relancer un comparatif de plaquettes.**

Les notes métier récentes corrigent l'ancien récap Excel : demi-finition et finition sont **deux passes successives du même T07**, pas simultanées. L'OP40 avait été recalculée à34,82 s depuis le fichier. Julien a ensuite confirmé Vc500 en machine alors que le fichier fourni porte400 : rechronométrer avant tout chiffrage définitif.

Proposition à discuter avec Matis et les méthodes : vérifier la gamme de surépaisseurs (sortieOP10 à15, sortieOP20 à13, final12±0,1), puis étudier une **sortieOP20 à12,5 et une seule passeOP40**. Confirmer ce que représentent les cotes et stocks par face, les tolérances, la capacité du posteOP20 et la tenue du wiper avant essai. La modification de gamme se prépare avec les méthodes/service technique.

Potentiel : supprimer une passe complète. Ancien calcul à400 :14,54 s ; à500, une simple mise à l'échelle donnerait11,63 s si trajectoire inchangée et sans limitation. **Ce n'est pas le gain final de la nouvelle gamme** : profondeur, programme, temps ajouté enOP20 et nouveau goulot doivent être pris en compte.

Conserver le wiper pendant cette discussion. Vérifier Ra, battement, épaisseur/profil et tenue à la charnière habituelle selon le plan de contrôle. Pour la bavure au centrage, observer séparément le T6401, sa sortie et la zone éventuellement reprise ensuite.

## Résultat attendu au départ

1. T521 : action faite ou déjà réalisée, gain de cycle mesuré.
2. T523D2 : témoin et premier palier documentés, décision sur le palier suivant et le relais Matis.
3. Une courte liste de nouvelles passes qualifiées, ou les données manquantes et qui les fournit.
4. PCI4 : accord sur l'étude d'une passe unique, responsabilités méthodes et mesures à faire avant essai.
5. Commande3500 à8,90 € : nuance et délai à compléter ; retour d'usage prévu pour soutenir la conversion durable. PDF économique disponible : `RECAP_ECONOMIES_COMMANDE_FINITION_3500.pdf`.

Sources : arbitrages et fiche essais SuperPouvoir30/11, récapitulatifs CN locaux, référence métier programmes-cn-temps-coupe (correctionPCI4), rapports d'essais antérieurs et déclaration Benjamin07/12. Aucun programme machine ni cloud modifié.
