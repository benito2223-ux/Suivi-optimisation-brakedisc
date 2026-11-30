# REPRISE DE SESSION — état exact au 28/11/2026 (fin de journée, mis à jour après la 4.172.1, 30/11)

**À lire en premier par toute nouvelle session / tout agent.** Complète `RECAP_AGENTS_2026-11-28.md` (précautions générales, toujours valables) ; en cas de contradiction, CE fichier prévaut pour l'état des versions.

## 1. Où en sont les versions
| Quoi | Valeur |
|---|---|
| **PROD** `suivi-optimisation-septfons.surge.sh` | **4.172.1** + checkup `2026-11-25.3` (30/11 : correctif des temps de coupe OP40 EMAG 1 ; 16 fichiers vérifiés md5 ; identiques à la 4.172.0 sauf `bilan_economique.html` et `version.json`). **Retour arrière** : PROD 4.172.0 sauvegardée octet pour octet dans `C:/Users/Admin/SeptFons_Backups_local/prod_4.172.0_2026-11-30` (16 fichiers + MD5.txt, hors dépôt) → `surge <ce dossier> suivi-optimisation-septfons.surge.sh` ; plus ancien : `prod_4.163.1_2026-11-29` + tag git `prod-4.163.1`. |
| **DEV** `suivi-optimisation-projet.surge.sh` | **4.172.1 déployé le 30/11** (`dist/` complet, microscope PWA sous `/microscope/` ; bilan identique au `dist/` local). |
| **Branche de travail** (dossier principal `C:\Users\Admin\Desktop\Stellantis_SeptFons`) | **`microscope-4.166`**, bâtie sur `prod-163-hotfix` (4.163.4) — poussée sur GitHub (code : `18dd6d4` = v4.172.1 ; tag `v4.172.0` = code de la PROD du 29/11). |
| 165 / `ux-rail` | **abandonnée** (moteur Conditions de coupe développé à part par Benjamin) |

**Entré en PROD le 29/11 avec la 4.172.0** (le DEV, 4.171.2, a le même code ; son numéro sera aligné au prochain déploiement DEV) : 4.163.2 (onglets + bandeau), 4.163.3 (boutons Variante/Dupliquer/Supprimer à double validation, tuile « Bilan de l'OP », coupe pure dépliable, fil d'Ariane), 4.163.4 (alignement typographique), 4.166.0/.1 (Outils › Microscope + plein écran), 4.167.0 (microscope depuis un essai : photo rapide / image mesurée), 4.168.0 (courbe d'usure VB selon pièces + projection), 4.168.1 (étiquettes de mesures décalées du point de départ), 4.168.2 (correctifs microscope issus d'une revue : plein écran, survol bandeau, curseurs, trait de calibration, annuler une suppression, libellés), 4.168.3 (import « Remplacer tout » : la garde de synchro demande confirmation au lieu de défaire l'import), 4.169.0 (microscope v2.4.0 : menu Export, critère d'usure repliable — déjà sur DEV), 4.170.0 (traces cloud ≤ 100 Ko — pas encore sur DEV). Détail de chaque version : `CHANGELOG.md`.

**Incident corrigé le 30/11 (4.172.1) — à connaître** : la 4.172.0 (`parseNombre` / `bornesChamp`) classait `tempsCoupe` en « > 0 » et rejetait **0 s**. Or des logements valent légitimement 0 s ; l'OP devenait « incomplète » et la coupe pure disparaissait (vu par Benjamin sur les OP40 EMAG 1 DV304 / DV356). Règle : **`tempsCoupe` ≥ 0** (jamais > 0) ; ne pas resserrer les bornes d'un champ sans relire les données réelles du cloud. Test : « 4.172.1 : un logement à 0 s… ».
**Donnée corrigée le 30/11 (cloud prod ET dev)** : **T548 = T549** sur les OP40 EMAG 1 DV304 (13,89 s, Vc 650, f 0,35) et DV356 (17,38 s, Vc 650, f 0,35). Le T548 est un outil **à cheval** du T549 : le programme CN ne l'appelle pas (`T548_T549 … STRADDLE TOOL`), les deux coupent **ensemble** (confirmé par Benjamin pour le DV356). Ne jamais remettre 0 s « parce que le T548 n'est pas dans le programme ». Cycle d'OP inchangé (groupe simultané = le plus long) : DV304 OP40 = 20,56 s, DV356 OP40 = 33,47 s. Vérifié à l'écran dans le Chrome de Benjamin sur la PROD. Écriture cloud faite en SQL (`update sync_shards` conditionné à `rev`, `rev+1`, `seq = nextval('public.sync_seq')`) — même effet que `sync_push`.

## 2. Passer en PROD (quand Benjamin dit « oui »)
Jeu complet de **16 fichiers** (pas moins !) : `node outils/build-coque.mjs` (créer un dossier `fonts/` vide avant, le supprimer après) → dossier de préparation = 10 fichiers de `dist/` + 6 fichiers checkup (`checkup.html`, `checkup.webmanifest`, `checkup-version.json`, `icons/checkup-192.png`, `checkup-512.png`, `checkup-512-maskable.png`, **blobs du commit `0ab66a5`**, build 2026-11-25.3) ; `index.html`/`service-worker.js`/`manifest.webmanifest`/icônes `icon-*` = tels qu'en ligne (curl) → `surge <dossier> suivi-optimisation-septfons.surge.sh` → **curl des 16 fichiers : 200 + md5 identiques** ; `ECHANGES.md`/`VERROU.md`/`.git/config` doivent rester en 404. Conseil donné à Benjamin : **essayer d'abord la caméra réelle sur le DEV**.

## 3. À tester par Benjamin (jamais vérifié ici)
- **Plein écran** du microscope sur le DEV 4.168.2 (bouton « Quitter » de taille normale ; correctif jamais vu à l'écran).
- **Caméra réelle** du microscope USB dans l'outil (le navigateur de test refuse la permission).
- **Envoi réel vers le bucket `photos`** de Supabase (les tests ont utilisé un envoi simulé).

## 4. Suites possibles (non faites)
Restes de la revue de la 4.168.1 : **échelle du cartouche PNG après changement de résolution** (`updateCalBadge`, `updateHud`, export, `envoyerHote` utilisent `cal.pxPerMm` brut au lieu de `pxPerMm()` — à vérifier, risque de mesure faussée) · outils inertes en direct (message affiché hors écran) · valeur de mesure en direct pendant le tracé · Maj = trait orthogonal · molette = zoom · rappel de calibration au changement de source/caméra · texte d'aide du bouton « ? » (cite encore le menu •••) · écran étroit (< 900 px) · pastille blanche dans la liste.
Courbe VB agrégée par scénario · raccourci microscope depuis la tuile logement · évolution « temps saisi figé » (mémoriser Vc/f à la mesure et recalculer) · restaurer sur le DEV l'OP30 et l'essai OP20 de 304x28 (seuls OP10/20/40 de base ont été recopiés depuis la PROD le 28/11 ; anciennes versions dans `sync_historique`).

**Déployer le DEV** : `mkdir fonts` → `node outils/build-coque.mjs` → `rmdir fonts` → `surge dist suivi-optimisation-projet.surge.sh` (le DEV n'a PAS les fichiers checkup : `dist/` seul) → curl + md5 des 6 fichiers. `dist/` n'est pas versionné.

**Piège n°8 (29/11)** — « Remplacer tout » sur le DEV : la garde de synchro (> 5 suppressions) annulait l'import en silence ; corrigé en 4.168.3 (confirmation puis suppressions par paquets de 5). Le cloud DEV porte 5 scénarios EMAG1 304x28RPE absents de la PROD : **exporter le DEV avant tout remplacement**. Les 4 scénarios de base PCI4 268 du cloud DEV ont été recopiés depuis la PROD le 29/11.

## 5. Sauvegardes (Benjamin veut « que les données ne se perdent jamais »)
- **Automatique** : tâche Windows « SeptFons Backup Supabase » (12h30, 18h30, ouverture de session, rattrapage) → `scripts/backup_supabase_auto.py` → copie locale `C:\Users\Admin\SeptFons_Backups_local` **et** Google Drive `CERAMTEC/Suivi optimisation Sept Fons - Sauvegardes/auto` ; `STATUS.txt` doit dire OK. Doc : `BACKUP_AUTOMATIQUE.md`.
- Backup manuel du 26/11 (127 Mo) et `archives/` copiés sur Drive (`…/archives_2026-11-28`).
- **Le dépôt GitHub `benito2223-ux/Suivi-optimisation-brakedisc` est PUBLIC** : ne jamais y pousser de données réelles sans l'accord de Benjamin (il a accepté la branche `sauvegarde-donnees-atelier`). `main`/`dev` GitHub sont périmés (4.146) ; la « branche par défaut » GitHub est à changer par lui.

## 6. Pièges rencontrés aujourd'hui (à ne pas refaire)
1. **Ne jamais enchaîner build + déploiement sans condition sur le résultat des tests** (un déploiement DEV est parti en échec le 28/11). Barrière : `python build_harness.py <sortie.js>` puis `node <sortie.js>`, deux fois « tout vert ».
2. Le harnais refuse la chaîne du nom de la feuille de style dans le monolithe (garde « coque 4.100 ») et lit le bloc Checkup : ne pas écrire certains mots dans le code (voir `build_harness.py`). Le microscope embarqué est en **base64** (`MC_SRC_B64`) : ne jamais l'éditer à la main, passer par `microscope/index.html` puis `python outils/inclure_microscope.py`.
3. Édition des fichiers : **CRLF** dans `bilan_economique.html` / `spk-app.css` / `spk-shell.js`. **Les scripts Python lancés en heredoc bash ont déjà perdu des antislashs** (`\n`, `\'`, `\"` mal rendus) : écrire le script dans un fichier avec l'outil d'écriture, utiliser `chr(92)` ou éviter les antislashs dans le JS généré, et vérifier avec `node --check` sur les scripts extraits du HTML.
4. Une animation `transform` sur un panneau (`spkFondu`) en fait le repère des éléments `position:fixed` : la couper pour tout plein écran.
5. Le DEV a son propre stockage navigateur ET son propre espace cloud `dev` (table `sync_shards`, `espace='dev'`) : il peut être vide de temps de coupe alors que la PROD est correcte (incident du 28/11 17h30). Un temps de coupe **saisi** prime toujours sur le calcul : changer Vc/f ne bouge pas le cycle d'une référence (voulu).
6. L'application remet `cloudSession` à null sans vraie session : pour tester l'envoi de photos, réaffecter avant chaque envoi.
7. Règles Benjamin : français, direction assumée, **jamais de déploiement Surge sans son « oui » à chaque fois** (DEV déployé sur demande explicite), K et P_req jamais visibles, nuances SPK (jamais les noms Greenleaf).
