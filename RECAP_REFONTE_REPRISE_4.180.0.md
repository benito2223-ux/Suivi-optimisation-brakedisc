# Refonte Reprise — synthèse DEV 4.180.0

## Situation

La version DEV 4.180.0 reprend la base PROD 4.174.1 et ajoute les Lots 0 à 3.
La PROD n’a pas été modifiée.

## Ce qui change par rapport à la PROD 4.174.1

### Lot 0 — export, restauration et isolement DEV

- L’export JSON contient maintenant l’arbre complet, les clés partagées, les pièces jointes et les textes des programmes CN.
- La restauration vérifie les compteurs et les invariants avant de remplacer les données.
- Les données DEV sont isolées du périmètre PROD.

### Lot 1 — essais fidèles au terrain

- Les essais distinguent clairement le problème physique, les résultats à compléter et la conclusion.
- Les statuts `a_completer` et `a_clarifier` restent distincts.
- La charnière cible et les règles de validation sont conservées.

### Lot 2 — mémoire et recherche

- Les conditions de coupe et les essais sont indexés localement.
- La recherche retrouve aussi les essais sans titre grâce aux observations, conclusions et conditions figées.
- Le résultat affiche un extrait et son contexte.
- Un clic ouvre la bonne fiche, le bon outil ou le bon logement.

### Lot 3 — hiérarchie et navigation

- Nouvelle lecture hiérarchique : `Reprise → Chantiers → Postes`.
- Les identifiants sont stables et indépendants des renommages.
- Les postes hors chantier restent visibles.
- Les ouvertures directes réinitialisent les filtres pour ne pas masquer un chantier clos ou un poste hors ligne.
- La navigation vers les essais, scénarios et Programmes CN est directe.
- La lecture seule conserve la navigation et masque les actions de modification.

## Compatibilité JSON

La compatibilité entre la PROD 4.174.1 et la DEV 4.180.0 est conservée.

- Aucun champ métier existant n’est supprimé.
- Les anciennes données restent lisibles.
- Les nouveaux éléments sont tolérés par la lecture des anciennes structures.
- L’aller-retour export/import conserve 100 % des compteurs et invariants testés.
- Les références de pièces jointes et les textes de programmes sont conservés dans le cycle export → découpage → assemblage.
- La vérification Lot 0 de non-régression JSON est passée dans le harnais complet.

## Vérifications finales

- Lot 0 : 21/21.
- Lot 1 : 141/141.
- Checkup : 33/33.
- Lot 3 hiérarchie : 33/33.
- Lot 3 écran : 35/35.
- Harnais complet : 1185 tests, 0 échec, deux passages consécutifs.
- DEV en ligne : 4.180.0.
- PROD en ligne : 4.174.1, inchangée.

## Test conseillé avec Matis

Faire un export JSON depuis la PROD, l’importer dans DEV, vérifier les compteurs, puis tester la navigation Reprise / Chantiers / Postes et la recherche. Exporter ensuite depuis DEV et vérifier que les données et les pièces jointes restent présentes.

