# Email à Matis — 01/12/2026 — v4 : temps de coupe + rebut, simplifié après retour Matis (liseré)

Objet : Disque 356x26 : temps de coupe des deux lignes et piste sur l'écart de rebut

Salut Matis,

J'ai comparé les programmes CN des deux lignes sur le 356x26. Deux sujets : les temps de coupe, et des pistes sur l'écart de rebut. Sur la surveillance outil, tu as déjà tout identifié avec le liseré et tu réactives, parfait, je ne reviens pas dessus.

Côté outil d'abord : la nouvelle version a un onglet Programmes par OP, et j'y ai déposé les programmes que tu nous as passés dans les opérations correspondantes (356 des deux lignes, 304, 268), version « en machine » datée du 01/12. Les prochaines versions se déposeront au même endroit, avec l'historique et le lien avec les essais.

1. Les temps de coupe

Le total par disque est presque le même : 112,5 s sur EMAG 1, 114 s sur EMAG 2. Mais chaque ligne est lente là où l'autre est rapide :

- OP10 : 38,65 s sur EMAG 1 / 29,5 s sur EMAG 2
- OP20 : 24,9 s / 33,1 s
- OP30 : 15,4 s / 14,8 s
- OP40 : 33,5 s / 36,5 s

Le plus gros écart est sur l'ébauche piste en OP10. EMAG 1 usine à Vc 500 en céramique, EMAG 2 à Vc 900 en CBN, même course. C'est 11 secondes par disque sur un seul poste. Basculer le poste sur le CBN comme EMAG 2, à regarder avec les régleurs.

En OP20, EMAG 2 peut prendre environ 6 s (T521, T525 et T529 plus lents qu'EMAG 1). En OP40, le T549 met 21,8 s sur EMAG 2 contre 17,4 s sur EMAG 1. Je n'en fais pas une recommandation pour l'instant, voir la partie 2.

Deux points à vérifier, indépendants du rebut :

1. Sur EMAG 2 en OP20, le T529 fait un retour à vide de 16,45 mm dans la fenêtre Montronix, environ 3,4 s. Déplacement d'usinage ou dégagement resté en avance de travail ? Si c'est un dégagement, on raccourcit la course. À voir avec un opérateur.

2. Sur le T549 : la série tourne en wiper 0,5 (rayon 0,8) à f 0,3. Les essais SL500 ont tourné en arête vive R1,6 à f 0,25. Aucun souci sur les pièces d'essai, mais il n'y a pas de remplacement à programme égal. Si la série passe au SL500 un jour, soit on garde la géométrie testée avec f 0,25, soit on revalide une version wiper.

2. L'écart de rebut entre les deux lignes

Les gards pointent le convoyage. C'est possible, et je te donne en fin de mail le moyen simple de trancher. En lisant les programmes, on a trouvé de notre côté deux choses.

La première rejoint ce que tu réactives : notre calcul dit que le T549 d'EMAG 1 fait travailler l'arête environ 26 % plus fort qu'EMAG 2 (Vc 650 et f 0,35 contre Vc 600 et f 0,3, même plaquette). Ça colle avec le 22/09 : Ra max atteint dès la pièce 15 sur EMAG 1. Une fois la surveillance remise, cette arête sera surveillée comme les autres. Si elle s'affole, on aura la confirmation directe.

La deuxième, ce sont des anomalies dans les programmes. Nos lectures viennent des fichiers, pas des pupitres, donc à vérifier en machine :

1. Le soufflage du mandrin est coupé côté 1 en OP40 : la ligne de soufflage est commentée dans L140_1 et active dans L140_2. Un appui mal soufflé au chargement fait du battement. Et en OP20, les buses de soufflage extérieur ne sont pas installées des deux côtés.
2. EMAG 2 incline légèrement la passe de finition piste (rampe de 20 µm sur la course) pour compenser la flexion du disque. EMAG 1 ne le fait pas alors que son arête pousse plus fort. Risque : variation d'épaisseur sur la piste.
3. Dans L140_2, une coquille : G95 au lieu de G96 sur la finition R114. La broche reste figée à 650 tr/min au lieu de suivre le diamètre. Une ligne à corriger.
4. Le paramètre CR_BD_THICKNESS vaut 24 côté 1, 26 côté 2, 29,3 sur EMAG 2 avant l'appel straddle. Si c'est un recalage mécanique, rien à dire. Sinon les côtés ne prennent pas la même surépaisseur par face, à voir dans la macro.

Le moyen de trancher sans toucher une machine : ventiler le rebut des 3 derniers mois sur 3 axes.

- le type de défaut : Ra, battement, épaisseur, profil, choc
- le côté EMAG 1 : le soufflage coupé est côté 1 seulement
- les rafales : des pièces isolées → le convoyage et le bridage, les gars ont raison. Des rafales de 5 à 20 pièces d'affilée → une arête qui s'use sans que rien ne le voie

Ce que je te demande :

1. cette ventilation (30 min, aucun arrêt machine)
2. au pupitre : vérifier que les programmes en machine contiennent bien ces lignes (soufflage commenté côté 1, coquille G95 côté 2), et ce que fait CR_BD_THICKNESS dans la macro

Les recaps Excel poste par poste sont prêts des deux lignes, dis-moi si je te les pose.

Bonne journée,
Benjamin
