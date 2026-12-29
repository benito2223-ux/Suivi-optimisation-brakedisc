/* ============================================================================
   Suivi d'optimisation — build de la coque UI
   ----------------------------------------------------------------------------
   QUE FAIT CE SCRIPT
   Il prend le monolithe `bilan_economique.html` du repo git et lui ajoute la
   COQUE de navigation : le rail graphite à gauche (bureau), la barre d'onglets
   en bas (mobile), les écrans de travail en plein écran, et la direction
   visuelle « Console d'atelier » (papier chaud, graphite, un seul orange).

   POURQUOI UN SCRIPT, ET PAS UN HTML ÉCRIT À LA MAIN
   La coque vit dans deux fichiers à part — `spk-app.css` (le thème) et
   `spk-shell.js` (le comportement) — pour que la retouche visuelle se fasse
   SANS toucher au monolithe. Le script ne fait que brancher ces deux fichiers
   sur le HTML et y appliquer quelques ajustements de texte.

   LE PIÈGE QU'IL ÉVITE
   Le monolithe se termine par `</script>` SANS `</body>`. Un script qui
   injecte sur `</body>` ne trouve pas d'ancre et echoue (ou, pire, injecte au
   mauvais endroit). On injecte donc APRÈS le dernier `</script>`.

   LE PIÈGE N° 2 — LES ANCRES
   Chaque transformation est vérifiée : si l'ancre n'est pas trouvée, le build
   ÉCHOUE bruyamment (code de sortie ≠ 0) au lieu de livrer un fichier
   silencieusement incomplet. C'est le principe « fail loudly ».

   LE PIÈGE N° 3 — LES FINS DE LIGNE
   Le fichier du repo est en CRLF (Windows), le snapshot de prod peut être en
   LF. Toutes les ancres multi-lignes ci-dessous sont écrites en `\n`. On
   normalise donc le HTML avant de chercher les ancres, puis on restitue CRLF
   en sortie pour ne pas créer un diff de 20 000 lignes dans git.

   RÉFÉRENCE : la coque a été construite le 20/10/2026 par l'agent
   `auto-designer` dans son workspace (`.openclaw-autoclaw/.../dev-build`).
   Le 20/10 au soir, elle a été PORTÉE ici pour que le repo git redevienne
   l'unique source — deux workflow déployaient sur le même domaine dev, et le
   repo git avait écrasé la coque. Voir ECHANGES.md, Tour 76 et 77.

   OU EST ECRIT LE RESULTAT
   IMPORTANT : le build n'ecrit PAS dans le monolithe versionne. Il assemble
   un fichier de DEPLOIEMENT (`dist/bilan_economique.html`), qui est le seul
   a etre publie sur Surge. Pourquoi :

   - le monolithe versionne reste le LOGICIEL METIER, seul, sans la coque :
     un tour de Z Code ne doit pas se retrouver avec un diff de 1,5 Mo parce
     que la coque a ete reinjectee ;
   - la coque se retouche dans `spk-app.css` / `spk-shell.js`, SANS toucher
     au monolithe ;
   - `dist/` est reconstruit a chaque deploiement, il n'est pas versionne
     (voir .gitignore).

   Le deploiement publie donc `dist/`, pas la racine.

   USAGE :  node outils/build-coque.mjs
   ============================================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HTML = path.join(RACINE, 'bilan_economique.html');
const CSS = path.join(RACINE, 'spk-app.css');
const SHELL = path.join(RACINE, 'spk-shell.js');
const DIST = path.join(RACINE, 'dist');

// CRLF ou LF ? On note, on normalise en LF pour les ancres, on restitue à la fin.
const brut = fs.readFileSync(HTML, 'utf8');
const crlf = brut.includes('\r\n');
let html = crlf ? brut.replace(/\r\n/g, '\n') : brut;

/* Le monolithe versionne ne doit PAS porter la coque : si elle y est, on la
   retire avant d'assembler, pour que le resultat ne depende pas de l etat du
   fichier. C'est ce qui rend le build reproductible d'une tour a l'autre. */
const A_SUPPRIMER = [
  /\n<link rel="stylesheet" href="spk-app\.css">/g,
  /\n<script src="spk-shell\.js" defer><\/script>/g
];
for (const motif of A_SUPPRIMER) html = html.replace(motif, '');

const remplacements = [];
const dejaFaits = [];

function remplacer(avant, apres, label) {
  // IDEMPOTENCE : le build doit pouvoir etre relance sur un monolithe qui
  // porte deja la coque (tour suivant de Z Code, par exemple). Si la
  // transformation est deja appliquee, on ne la rejoue pas.
  const dejaApplique = html.includes(apres);
  const occurrences = html.split(avant).length - 1;
  if (occurrences === 0 && dejaApplique) {
    dejaFaits.push(label);
    return;
  }
  if (occurrences === 0) {
    throw new Error(
      'ancre introuvable : ' + label + '\n' +
      'Le monolithe a change depuis le dernier build. Reprendre l ancre ici, ' +
      'ou faire disparaitre la transformation si elle n a plus lieu d etre.'
    );
  }
  if (occurrences !== 1) {
    throw new Error('ancre ambigue (' + occurrences + ' occurrences) : ' + label);
  }
  html = html.replace(avant, apres);
  remplacements.push(label);
}

/* --------------------------------------------------------------------------
   1. Le thème du navigateur suit le bleu de la charte (v4.145.2 : plus de graphite).
   -------------------------------------------------------------------------- */
remplacer(
  '<meta name="theme-color" content="#1a1a1a">',
  '<meta name="theme-color" content="#1B5EA6">',
  'theme-color du navigateur'
);

/* 1 bis (v4.145.3). Le monolithe se déclare « prêt » à son premier rendu, AVANT que la coque (spk-shell.js, defer) ait posé
   le rail et la nouvelle en-tête : on voyait un instant l'ancienne mise en page. Dans le livré, c'est la coque qui lève
   l'écran de chargement, une fois son rail posé. */
remplacer(
  '/* v4.120 — la révélation : le premier rendu est posé, le squelette peut se montrer. */\ndocument.documentElement.setAttribute("data-pret", "1");',
  '/* v4.120 — la révélation est faite par la coque (spk-shell.js) une fois le rail posé. */',
  'révélation différée à la coque (plus de mise en page ancienne entrevue)'
);

/* --------------------------------------------------------------------------
   2. (RETIRÉ en 4.101.1) — l'amener au haut de la Synthèse vit désormais
      DANS le monolithe : le handler de syntheseBtn ferme proprement les
      panneaux (voile modal inclus) et scrolle vers le haut. La coque ne
      transforme plus ce handler — le build doit rester reproductible.
   -------------------------------------------------------------------------- */

/* --------------------------------------------------------------------------
   3. Le Plan de conversion devient un espace de travail : meme sans ligne
      chiffree, il explique la suite au lieu d afficher une phrase vide.
   -------------------------------------------------------------------------- */
const ETAT_VIDE_PLAN = `
<div class="plan-empty">
  <div class="plan-empty-copy">
    <p class="plan-empty-kicker">Le passage à la cible, article par article</p>
    <h2>La production devient une feuille de route.</h2>
    <p class="plan-empty-lead">Dès qu'un scénario est en production, chaque article est chiffré ici : consommation actuelle, cible, seuil de neutralité et gain annuel. Tu décides de l'étape de chaque ligne — le potentiel ne compte que ce que tu as réellement posé.</p>
    <ol class="plan-empty-steps">
      <li><span>01</span><div><b>Chiffrer</b><p>Le plan reprend les articles et leurs volumes de production.</p></div></li>
      <li><span>02</span><div><b>Proposer</b><p>La cible et le prix cible se règlent ligne par ligne.</p></div></li>
      <li><span>03</span><div><b>Gagner</b><p>Le gain annuel se calcule en direct ; le CSV part en réunion.</p></div></li>
    </ol>
    <button class="primary" type="button" onclick="fermerPanneaux(); document.getElementById('addBtn').click();">Créer un scénario de production</button>
  </div>
  <div class="plan-empty-preview" aria-label="Aperçu d'une ligne du plan">
    <div class="pep-top"><span>APERÇU</span><b>KY3500 → LKT640</b></div>
    <div class="pep-line"><span>Prix actuel</span><b>8,40 €</b></div>
    <div class="pep-line"><span>Cible</span><b>5,00 €</b></div>
    <div class="pep-line"><span>Seuil de neutralité</span><b>60 %</b></div>
    <div class="pep-gain"><span>Gain annuel</span><b>− 12 400 €</b></div>
    <p>Exemple de lecture. Les chiffres réels viennent de tes scénarios en production.</p>
  </div>
</div>`;
const ANCRE_PLAN_VIDE = /if\(!lignes\.length\) return `<p class="panel-hint">Aucun article de production chiffré[^`]*`;/;
if (ANCRE_PLAN_VIDE.test(html)) {
  html = html.replace(ANCRE_PLAN_VIDE, 'if(!lignes.length) return ' + JSON.stringify(ETAT_VIDE_PLAN) + ';');
  remplacements.push('etat vide du Plan de conversion (espace de travail)');
} else if (html.includes('plan-empty-copy')) {
  dejaFaits.push('etat vide du Plan de conversion (espace de travail)');
} else {
  throw new Error('ancre introuvable : etat vide du Plan de conversion');
}

/* --------------------------------------------------------------------------
   4. (v4.104) — le titre du Plan est deja posé sans emoji dans le monolithe,
      et les contrôles de consommation sont montés en tête du panneau par
      renderPlan lui-même : plus de transformation ici. Les ancres de cette
      section vivent désormais dans le source ; le build ne les détourne pas.
   -------------------------------------------------------------------------- */

/* --------------------------------------------------------------------------
   5. Le prix cible par defaut est sorti du code A LA SOURCE (v4.103.0).
      Decision Benjamin du 20/10 (« chaque plaquette a son prix »), d'abord
      appliquee par ce build en detournant le monolithe — ce qui faisait
      DIVERGER les deux mondes : le harnais testait des comportements
      (prix par defaut, suggestion KY3500 a 5 EUR) que le fichier servi ne
      connaissait plus. Le retrait vit maintenant dans bilan_economique.html
      lui-meme ; ce build n'a plus qu'a EMPECHER le retour :
      une seule occurrence de prixSpk quelque part = build en echec.
   -------------------------------------------------------------------------- */
if (html.includes('prixSpk')) {
  throw new Error('prixSpk encore reference — la decision Benjamin du 20/10 (chaque plaquette a son prix, pas de prix par defaut) a ete contournée');
}

/* --------------------------------------------------------------------------
   5 bis. (v4.129.0, LOT 5 — hygiène) — Les tests ne partent plus dans le
      fichier livré. Le bloc « Tests du moteur economique » (~3 500 lignes :
      la suite intégrée et son appel par #tests) reste dans le monolithe
      versionné — le harnais y lit sa matière — mais le dist s'en passe :
      ~14 % de moins à télécharger à chaque mise à jour sur les postes.
      La « botte secrete » (v4.42) vivait DANS ce bloc : elle masque la
      partie K de l'aide aux accès non autorisés, elle doit continuer de
      tourner sur le livré — elle est extraite du bloc retiré et reposée à
      la même place, l'ordre d'exécution ne change pas.
   -------------------------------------------------------------------------- */
const MARQUE_TESTS = 'Tests du moteur economique';
const APPEL_TESTS = 'if(location.hash === "#tests") runTests();\n</script>';
const MARQUE_BOTTE = '/* v4.42 — botte secrete';
const MARQUE_REMPLACEMENT = 'spk-botte-secrete-livre';
if (html.includes(MARQUE_TESTS)) {
  const iMarque = html.indexOf(MARQUE_TESTS);
  const iCom = html.lastIndexOf('<!--', iMarque);
  const iFin = html.indexOf(APPEL_TESTS, iMarque);
  if (iCom < 0 || iFin < 0) throw new Error('bloc des tests introuvable (commentaire ou appel #tests)');
  const span = html.slice(iCom, iFin + APPEL_TESTS.length);
  if (!span.includes('function runTests(){')) throw new Error('la span retirée ne porte pas la suite intégrée — ancre à reprendre');
  if (!span.includes(MARQUE_BOTTE)) throw new Error('la botte secrete (v4.42) introuvable dans le bloc des tests — la retirer du bloc d abord');
  const botte = span.slice(span.indexOf(MARQUE_BOTTE), span.indexOf(APPEL_TESTS, span.indexOf(MARQUE_BOTTE))).trim();
  if (!botte.endsWith('})();')) throw new Error('la botte secrete ne se termine pas comme attendu');
  const REMPLACEMENT = '<script>\n' +
    '/* v4.129.0 (LOT 5) — la suite intégrée du monolithe ne voyage plus avec le\n' +
    '   fichier livré : elle reste dans le source versionné, le harnais y lit sa\n' +
    '   matière. Ne reste ici que la botte secrete (v4.42), extraite du bloc des\n' +
    '   tests : elle masque la partie K de l aide aux accès non autorisés — elle\n' +
    '   doit continuer de s exécuter sur le fichier livré. Marque : ' + MARQUE_REMPLACEMENT + ' */\n' +
    botte + '\n</script>';
  html = html.slice(0, iCom) + REMPLACEMENT + html.slice(iFin + APPEL_TESTS.length);
  remplacements.push('retrait des tests du fichier livre (botte secrete preservee)');
} else if (html.includes(MARQUE_REMPLACEMENT)) {
  dejaFaits.push('retrait des tests du fichier livre (botte secrete preservee)');
} else {
  throw new Error('ni bloc des tests ni remplacement v4.129 — le monolithe a changé, reprendre l ancre');
}

/* --------------------------------------------------------------------------
   5 ter. (v4.186.0 — P0 confidentialité SPK) — Les points de production K_REF
      et la formule interne kvfDe ne doivent jamais voyager en clair dans le
      livrable public (`dist/bilan_economique.html`). Ils restent dans le
      source versionné pour la suite de tests locale, et sont neutralisés au
      build dans `dist/`.
   -------------------------------------------------------------------------- */
const RE_KREF = /const K_REF = \[174, 448\];[^\n]*/;
const RE_KVF = /function kvfDe\(logement\)\{[\s\S]*?return \{ k \};\n\}/;
if (RE_KREF.test(html) && RE_KVF.test(html)) {
  html = html.replace(RE_KREF, 'const K_REF = [0, 0]; // neutralisé dans le livrable public (v4.186.0)');
  html = html.replace(RE_KVF, 'function kvfDe(){ return { k: null }; } // formule interne retirée du livrable public (v4.186.0)');
  remplacements.push('neutralisation K_REF / kvfDe dans le livré public');
} else if (html.includes('formule interne retirée du livrable public')) {
  dejaFaits.push('neutralisation K_REF / kvfDe dans le livré public');
} else {
  throw new Error('ancres K_REF / kvfDe introuvables pour la neutralisation publique');
}

/* --------------------------------------------------------------------------
   6. Le theme arrive apres tous les styles inline et avant le script metier :
      il doit pouvoir SURCHARGER le CSS du monolithe, pas l'inverse.
   -------------------------------------------------------------------------- */
const wrapIndex = html.indexOf('<div class="wrap"');
if (wrapIndex < 0) throw new Error('wrap introuvable');
const firstScript = html.indexOf('<script>', wrapIndex);
if (firstScript < 0) throw new Error('script introuvable');
const lastStyle = html.lastIndexOf('</style>', firstScript);
if (lastStyle < 0) throw new Error('style introuvable');
if (html.includes('<link rel="stylesheet" href="spk-app.css">')) {
  dejaFaits.push('injection du lien vers spk-app.css');
} else {
  const insert = lastStyle + '</style>'.length;
  html = html.slice(0, insert) + '\n<link rel="stylesheet" href="spk-app.css">\n' + html.slice(insert);
  remplacements.push('injection du lien vers spk-app.css');
}

/* --------------------------------------------------------------------------
   7. La coque de navigation est chargee APRES le script metier : elle
      deplace les boutons existants dans le rail, sans recreer leurs
      ecouteurs. Le fichier se termine par `</script>` SANS `</body>` : on
      injecte donc apres le dernier `</script>`, jamais sur `</body>`.
   -------------------------------------------------------------------------- */
if (html.includes('<script src="spk-shell.js" defer></script>')) {
  dejaFaits.push('injection du script de coque spk-shell.js');
} else {
  const lastScriptEnd = html.lastIndexOf('</script>');
  if (lastScriptEnd < 0) throw new Error('fin de script introuvable');
  html = html.slice(0, lastScriptEnd + '</script>'.length)
    + '\n<script src="spk-shell.js" defer></script>\n'
    + html.slice(lastScriptEnd + '</script>'.length);
  remplacements.push('injection du script de coque spk-shell.js');
}

/* --------------------------------------------------------------------------
   8. Restitution des fins de ligne d'origine, pour ne pas faire bouffer le
      diff de git de 20 000 lignes.
   -------------------------------------------------------------------------- */
if (crlf) html = html.replace(/\n/g, '\r\n');

/* --------------------------------------------------------------------------
   7 bis. (v4.129.0, LOT 5) — les contrôles du LIVRÉ, dernière ligne de
      défense avant l'écriture du dist : le fichier assemblé ne porte NI la
      suite intégrée, NI un style déséquilibré (leçon 4.124.0 : une accolade
      orpheline casse la moitié de la page sans AUCUNE erreur console — les
      tests texte ne voient pas le rendu).
   -------------------------------------------------------------------------- */
if (html.includes('runTests')) throw new Error('le fichier livre porte encore la suite intégrée — l étape 5 bis n a pas tourné');
if (html.includes('const K_REF = [174, 448]')) throw new Error('le fichier livre expose encore K_REF en clair — l étape 5 ter n a pas tourné');
if (html.includes('vf * Math.sin(kr')) throw new Error('le fichier livre expose encore la formule kvfDe en clair — l étape 5 ter n a pas tourné');
{
  let i = 0;
  while (i < html.length) {
    const d = html.indexOf('<style', i);
    if (d < 0) break;
    const f = html.indexOf('</style>', d);
    if (f < 0) throw new Error('bloc style non fermé dans le livré');
    const corps = html.slice(html.indexOf('>', d) + 1, f);
    const o = corps.split('{').length - 1;
    const c = corps.split('}').length - 1;
    if (o !== c) throw new Error('bloc style déséquilibré dans le livré (octet ' + d + ') : ' + o + ' ouvrantes, ' + c + ' fermantes');
    i = f + 8;
  }
  console.log('  livre : sans la suite intégrée, ' + (html.split('<style').length - 1) + ' blocs style équilibrés');
}

/* On assemble dans dist/ : le monolithe versionne reste intact. */
fs.mkdirSync(DIST, { recursive: true });
const SORTIE = path.join(DIST, 'bilan_economique.html');
fs.writeFileSync(SORTIE, html, 'utf8');

/* Les fichiers annexes de la coque vont avec le HTML. */
for (const nom of ['spk-app.css', 'spk-shell.js']) {
  fs.copyFileSync(path.join(RACINE, nom), path.join(DIST, nom));
}
fs.mkdirSync(path.join(DIST, 'fonts'), { recursive: true });
/* v4.112 — purge AVANT copie : le build ne nettoyait pas dist/, et le retrait
   des 8 polices mortes est reparti une fois avec les anciennes encore dans
   dist/ (vues après déploiement, corrigé le jour même). Un dossier fonts/
   source vide reste vide au dist. */
for (const f of fs.readdirSync(path.join(DIST, 'fonts'))) {
  fs.rmSync(path.join(DIST, 'fonts', f), { force: true });
}
if (fs.existsSync(path.join(RACINE, 'fonts'))) {
  for (const f of fs.readdirSync(path.join(RACINE, 'fonts'))) {
    fs.copyFileSync(path.join(RACINE, 'fonts', f), path.join(DIST, 'fonts', f));
  }
}
for (const nom of ['index.html', 'manifest.webmanifest', 'service-worker.js', 'checkup.html', 'checkup.webmanifest', 'checkup-version.json']) {
  const src = path.join(RACINE, nom);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DIST, nom));
}
/* Benjamicro est une PWA autonome publiée sous /microscope/. On ne copie que
   son paquet exécutable : l'image source haute définition reste dans le dépôt. */
const microscopeDist = path.join(DIST, 'microscope');
fs.rmSync(microscopeDist, { recursive: true, force: true });
fs.mkdirSync(microscopeDist, { recursive: true });
for (const nom of ['index.html', 'manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png']) {
  fs.copyFileSync(path.join(RACINE, 'microscope', nom), path.join(microscopeDist, nom));
}
fs.mkdirSync(path.join(DIST, 'icons'), { recursive: true });
for (const f of fs.readdirSync(path.join(RACINE, 'icons'))) {
  fs.copyFileSync(path.join(RACINE, 'icons', f), path.join(DIST, 'icons', f));
}

/* --------------------------------------------------------------------------
   La liste blanche de publication (`.surgeignore`).
   Surge lit ce fichier DANS le dossier deploye : il doit donc vivre dans
   `dist/`, pas seulement a la racine. Il est strict par defaut (`*` puis
   exceptions) : tout ce qui n'est pas explicitement liste ne part JAMAIS
   sur Surge — donnees d'essais, notes internes, journal, outillage.
   --------------------------------------------------------------------------- */
const SURGEIGNORE = `# Deploiement verrouille (genere par outils/build-coque.mjs).
# Seuls ces fichiers partent sur Surge. Tout le reste reste local :
# donnees d'essais reelles, notes internes, journal, outillage.
*
!bilan_economique.html
!index.html
!version.json
# La coque de navigation (v4.100.0)
!spk-app.css
!spk-shell.js
# PWA : manifeste reel + service worker + icones
!manifest.webmanifest
!checkup.html
!checkup.webmanifest
!checkup-version.json
!icons/checkup-192.png
!icons/checkup-512.png
!icons/checkup-512-maskable.png
!service-worker.js
!icons
!icons/icon-192.png
!icons/icon-512.png
!icons/icon-512-maskable.png
# Benjamicro : PWA autonome, sans marque tierce
!microscope
!microscope/index.html
!microscope/manifest.webmanifest
!microscope/sw.js
!microscope/icon-192.png
!microscope/icon-512.png
# Polices : v4.112 — les 8 fichiers de la coque d'origine sont retires
# (Barlow/Public Sans/IBM Plex mortes, l'app embarque ses polices en base64).
# La ligne !fonts reste pour le jour ou une police de marque revient.
!fonts
`;
fs.writeFileSync(path.join(DIST, '.surgeignore'), SURGEIGNORE, 'utf8');

/* v4.126 (LOT 1 du brief complémentaire) — version.json : quelques octets que
   la page fetch pour détecter une nouvelle version, au lieu du HTML complet
   (~1,8 Mo) toutes les 60 s. La version lue dans le SOURCE, jamais une
   constante à maintenir à la main. */
const mVersion = html.match(/TOOL_VERSION\s*=\s*"([^"]+)"/);
fs.writeFileSync(path.join(DIST, 'version.json'),
  JSON.stringify({ v: mVersion ? mVersion[1] : '' }), 'utf8');

console.log('coque assemblee dans dist/');
console.log('  sortie : ' + path.relative(RACINE, SORTIE));
console.log('  transformations appliquees : ' + remplacements.length);
remplacements.forEach((r, i) => console.log('   ' + (i + 1) + '. ' + r));
if (dejaFaits.length) {
  console.log('  deja en place : ' + dejaFaits.length);
  dejaFaits.forEach((r, i) => console.log('   - ' + r));
}
console.log('  taille : ' + fs.statSync(SORTIE).size + ' octets');
console.log('  fins de ligne : ' + (crlf ? 'CRLF (d origine)' : 'LF (d origine)'));
console.log('  css : ' + path.relative(RACINE, CSS));
console.log('  shell : ' + path.relative(RACINE, SHELL));
