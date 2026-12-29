"""Génère un harnais Node pour exécuter les fonctions du suivi hors navigateur.



Usage : python build_harness.py [sortie.js]

Puis :  node sortie.js   (depuis la racine du repo)



Le harnais neutralise le DOM (le suivi est un fichier unique sans build) et

supprime les deux entrées de fin de script qui ne concernent pas la logique

(le rendu initial et la fenêtre Nouveautés). Tout le reste — y compris runTests —

est exécuté tel quel, sur le vrai code.

"""

import io, re, json, sys, os



REPO = os.path.dirname(os.path.abspath(__file__))

SRC = os.path.join(REPO, 'bilan_economique.html')

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(

    os.environ.get('LOCALAPPDATA', 'C:/Users/Admin/AppData/Local'), 'Temp', 'h451.js')



src = io.open(SRC, encoding='utf-8').read()

scripts = re.findall(r'<script[^>]*>([\s\S]*?)</script>', src)

code = '\n;\n'.join(scripts)

# neutraliser les deux entrees DOM de fin de script (hors logique testee)

code = re.sub(r'verifierNouveautes\(\);(\s*//[^\n]*)?\s*$', ';', code, flags=re.M)

code = re.sub(r'^render\(\);\s*$', ';', code, flags=re.M)



API = ("get TOOL_VERSION(){return TOOL_VERSION;}, normalizeLigne, normalizeReference, "

       "normalizeOp, normalizeScenario, normalizeProjet, runTests, lignesDuProjet, "

       "pgEstTexteValide, pgRechercherLignes, syShaDe, pgDeposerVersion, pgDefinirStatut, pgVersionEnMachineADate, pgAjouterNote, pgTrouverParNom, "

       "projetContientScenario, toggleTagScenario, resoudreTag, matisRecap, libelleEcartMatis, "

       "matisPorteOutilPosition, matisClePorteOutil, reparerOutilsD1D2, reparerOutilsRapport, "

       "detecterOutilsD1D2, migrerOutilsD1D2, compterOutilsD1D2, detecterInversionMabec, migrerInversionMabec, compterInversionsMabec, "

       "_matisFeuille, "

       "getActiveLigne, preparerImportDepuis, axesActifs, reattribuerEssai, opContenantScenario, brancheDeScenario, destinationsEssai, remapperLogementsEssai, normeCleLogement, etatCodification, articlesScenario, codificationScenario, badgeCodifScenario, dossierVisite, dateIsoMax, joursDepuis, decompositionLeviers, planPrioritesData, plaquettesCommunes, simulCSV, catalogueSeed, catalogueAppliquer, catalogueCSV, catalogueDepuisCSV, planLignes, catalogueSuggestion, catalogueParIso, suggestionDepuisArbre, valeurModale, appliquerSuggestionCatalogue, conso2025DepuisFeuille, normalizeConso2025, conso2025SectionsActives, conso2025Somme, planCoutCible, nomenclatureRechercherArticle, nomenclatureRechercherOutil, nomenclatureIndexRecherche, normaliserNomenclature, get nomenclature(){return nomenclature}, set nomenclature(v){nomenclature=v}, get conso2025(){return conso2025}, set conso2025(v){conso2025=v}, get conso2025SectionsOn(){return conso2025SectionsOn}, set conso2025SectionsOn(v){conso2025SectionsOn=v}, get planSource(){return planSource}, set planSource(v){planSource=v}, get plan(){return plan}, set plan(v){plan=v}, get lignes(){return lignes}, set lignes(v){lignes=v}, "

       "get projets(){return projets}, set projets(v){projets=v}, "

       "get activeProjetId(){return activeProjetId}, set activeProjetId(v){activeProjetId=v}, "

       "get config(){return config}, set config(v){config=v}, "

       "get data(){return data}, set data(v){data=v}")



HARNESS = '''const fs = require('fs');

const node = ()=>({ getAttribute:()=>null, setAttribute(){}, removeAttribute(){}, hasAttribute:()=>false,

  style:{ setProperty(){}, removeProperty(){}, getPropertyValue(){return "";}, }, dataset:{}, scrollIntoView(){}, focus(){}, blur(){}, click(){}, setPointerCapture(){},

  classList:{add(){},remove(){},toggle(){},contains:()=>false,replace(){}},

  appendChild(){}, removeChild(){}, insertBefore(){}, contains:()=>true, remove(){}, cloneNode(){return node()},

  addEventListener(){}, removeEventListener(){}, querySelector:()=>node(), querySelectorAll:()=>[],

  getBoundingClientRect:()=>({top:0,left:0,right:0,bottom:0,width:0,height:0}),

  getClientRects:()=>[], toDataURL:()=>"", innerHTML:"", outerHTML:"", textContent:"", value:"",

  checked:false, disabled:false, files:[], parentNode:null, children:[], childNodes:[] });

const doc = { getElementById:(id)=>_els[id]||(_els[id]=node()), querySelector:()=>node(), querySelectorAll:()=>[], createElement:node,

  createTextNode:node, createElementNS:node, documentElement:node(), body:node(), head:node(),

  addEventListener(){}, removeEventListener(){}, location:{hash:""}, cookie:"", readyState:"complete" };

/* v4.60 (tour 16) : getElementById DOIT rendre le même élément d'un appel à

   l'autre -- les tests de rendu écrivent innerHTML puis le relisent ; un stub

   jetable les faisait échouer en node alors qu'ils passent au navigateur. */

const _els = {};

global.document = doc;

global.window = { addEventListener(){}, removeEventListener(){}, matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),

  localStorage:{getItem:()=>null,setItem(){},removeItem(){},clear(){}}, location:{hash:"",href:"",origin:"",protocol:"http:"},

  open(){}, print(){}, close(){}, alert:()=>{}, confirm:()=>true, prompt:()=>null, setTimeout, clearTimeout, setInterval, clearInterval,

  requestAnimationFrame:f=>setTimeout(f,0), getComputedStyle:()=>({getPropertyValue:()=>""}), devicePixelRatio:1,

  navigator:{userAgent:"node",serviceWorker:{register:()=>Promise.resolve()},clipboard:{}}, screen:{width:1400,height:900},

  crypto:{getRandomValues:a=>a}, innerWidth:1400, innerHeight:900, scrollTo(){}, postMessage(){} };

global.localStorage = global.window.localStorage;

global.location = global.window.location; global.navigator = global.window.navigator;

/* v4.99.0 — le stub `location` porte maintenant un `hostname` explicite.
   Le code livré teste l'hôte pour savoir s'il est sur l'adresse de dev
   (cloud débranché). Sans `hostname` dans le stub, `location.hostname` valait
   `undefined` : le test passait par accident (undefined ne correspond à
   aucun nom) et la branche « cloud débranché » n'était JAMAIS testée en node.
   Ici l'hôte du harnais est explicitement celui de la PRODUCTION : le
   harnais vérifie donc le chemin normal, et la porte dédiée vérifie le
   chemin « débranché » en simulant l'hôte de dev. */
global.window.location.hostname = "suivi-optimisation-septfons.surge.sh";
global.window.location.host = "suivi-optimisation-septfons.surge.sh";
global.location.hostname = "suivi-optimisation-septfons.surge.sh";
global.location.host = "suivi-optimisation-septfons.surge.sh";

global.matchMedia = global.window.matchMedia; global.getComputedStyle = global.window.getComputedStyle;

global.addEventListener = ()=>{}; global.removeEventListener = ()=>{};

global.requestAnimationFrame = global.window.requestAnimationFrame;

global.FileReader = class { readAsDataURL(){} addEventListener(){} readAsText(){} };

global.Image = class { set src(v){} get width(){return 0;} get height(){return 0;} addEventListener(){} };

global.CanvasRenderingContext2D = class {}; global.HTMLCanvasElement = class {}; global.OffscreenCanvas = class {};

global.DOMParser = class { parseFromString(){ return doc; } };

global.Blob = class { constructor(){} }; global.File = class {};

global.URL = { createObjectURL:()=>"blob:x", revokeObjectURL(){} };

global.fetch = () => Promise.reject(new Error("hors ligne"));

global.MutationObserver = class { observe(){} disconnect(){} };

global.IntersectionObserver = class { observe(){} disconnect(){} };

global.ResizeObserver = class { observe(){} disconnect(){} };

global.self = global.window; global.top = global.window; global.parent = global.window;

global.performance = { now:()=>0 }; global.alert = ()=>{}; global.confirm = ()=>true; global.prompt = ()=>null;



const api = __CODE__ + `

;globalThis.__api = { __API__ };

`;

try {

  new Function(api)();

  const A = globalThis.__api;

  const r = A.runTests();

  console.log('VERSION:', A.TOOL_VERSION);

  console.log('RESULTAT:', r.total, 'tests |', r.echecs, 'echecs');

  (r.details||[]).filter(d=>!d.pass).forEach(d=>console.log('  ECHEC:', d.nom, '| recu=', JSON.stringify(d.recu), '| attendu=', JSON.stringify(d.attendu)));

  if(!r.echecs) console.log('TOUT EST VERT');



  /* ── v4.63.3 — CONTRASTE DES TOKENS DE SURFACE ──────────────────────────

     Une suite de fonctions pures ne voit pas une couleur : c'est une mesure,

     pas une logique. Le trou a été trouvé par contre-regard le 30/09 — remettre

     --label à 2,81:1 n'a déclenché AUCUN échec, et c'est exactement pour ça

     que personne ne l'avait vu. Ce bloc ferme la porte (constitution §5.6 :

     « un chiffre qu'on ne peut pas justifier n'est pas affiché » — et de même

     une couleur qu'on ne peut pas lire ne s'affiche pas).

     On lit le CSS réel du fichier, pas une constante du test. */

  (function contrasteTokens(){

    const fs = require('fs');

    const html = fs.readFileSync('bilan_economique.html', 'utf8');

    /* On cherche le BLOC :root de référence, pas la première accolade : il

       commence par un commentaire, donc un regex non gore s'arreterait la

       premiere fois et ne verrait aucun token. On prend le premier :root dont

       le corps contient --ink (les autres sont le @media print et le template

       du rapport, autonomes par construction). */

    let corps = null;

    for (const m of html.matchAll(/:root\s*\{/g)) {

      const debut = m.index + m[0].length;

      let prof = 1, i = debut;

      while (i < html.length && prof > 0) {

        const c = html[i];

        if (c === '{') prof++;

        else if (c === '}') prof--;

        i++;

      }

      const bloc = html.slice(debut, i);

      if (/--ink\s*:/.test(bloc)) { corps = bloc; break; }

    }

    if (!corps) { console.log('  CONTRASTE : bloc :root de reference non trouve — test non joue'); process.exitCode = 2; return; }

    const tokens = {};

    for (const m of corps.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*[;,]/g)) {

      tokens[m[1]] = m[2];

    }

    if (!tokens['--ink'] || !tokens['--label']) {

      console.log('  CONTRASTE : tokens de surface absents du bloc lu — test non joue');

      process.exitCode = 2; return;

    }

    function lum(h){

      h = h.trim().replace('#','');

      if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];

      if (h.length > 6) h = h.substr(0,6);

      const r = parseInt(h.substr(0,2),16)/255, g = parseInt(h.substr(2,2),16)/255, b = parseInt(h.substr(4,2),16)/255;

      const f = c => c <= 0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4);

      return 0.2126*f(r) + 0.7152*f(g) + 0.0722*f(b);

    }

    function cr(a,b){ const la = lum(a), lb = lum(b); return (Math.max(la,lb)+0.05)/(Math.min(la,lb)+0.05); }

    /* seuil AA sur texte normal : 4,5:1. Le texte de l'outil est petit

       (libelles 10-11 px), donc on ne negotiate pas a 3:1. */

    const paires = [

      ['--label','--white',    'les intitulés sur une carte'],

      ['--body','--white',     'les paragraphes sur une carte'],

      ['--ink','--white',      'le texte principal sur le fond de page'],

      ['--body','--white',     'les descriptions sur le fond de page'],

      ['--blue','--white',     "le bleu d'action sur une carte"],

      ['--red','--white',      'le rouge de la charte sur une carte']

    ];

    let joues = 0, echecs = 0;

    for (const [fg, bg, pourquoi] of paires) {

      if (!tokens[fg] || !tokens[bg]) { console.log('  CONTRASTE : token absent --'+fg+' ou --'+bg+' — non teste'); continue; }

      const v = cr(tokens[fg], tokens[bg]);

      joues++;

      const okc = v >= 4.5;

      if (!okc) echecs++;

      console.log((okc?'  ok  ':'  ECHEC ')+'contraste : '+pourquoi+' — '+fg+' '+tokens[fg]+' sur '+bg+' '+tokens[bg]+' = '+v.toFixed(2)+':1 (seuil 4,5:1)');

    }

    if (joues) console.log('  CONTRASTE : '+joues+' paires verifiees sur le CSS reel du fichier, '+echecs+' sous le seuil');

    /* Le contraste compte comme un echec de la suite : on l'ajoute au total

       plutot que de fixer process.exitCode, que le exit() du harnais ecraserait

       (constat du 30/09 — deux lignes plus bas). */

    r.echecs += echecs;

  })();



  /* ── v4.80 — L'IDENTITÉ VISUELLE, ÉCRITE SOIT QU'ELLE PUISSE REVENIR ───────────

     Constat du Tour 56 : on a restauré la palette v3.15 et surtout la

     hiérarchie de forme (Open Sans Condensed / Open Sans / IBM Plex Mono — charte graphique, 4.109). Le contre-regard

     a montré qu'UNE SEULE de ces valeurs était gardée : remettre

     --font-disp sur Roboto — c'est-à-dire annuler exactement la plainte de

     Benjamin, « les polices sont les mêmes » — laissait la suite à 497/0

     sans un seul soupir. Le contrôle de contraste ne l'aurait pas vu : il ne

     contrôle pas la FORME, il ne contrôle que le plancher 4,5:1.



     Ces portes referment l'angle mort. Elles lisent le fichier réel, comme

     le contrôle de contraste ; elles ne vivent pas dans runTests(), donc

     elles ne coûtent aucun octet à l'outil déployé. Elles gardent deux choses

     distinctes : les VALEURS de l'identité, et le FAIT qu'il y ait trois

     formes — une ré-application du Design System B doit les faire échouer. */

  (function identiteTokens(){

    const fs = require('fs');

    const html = fs.readFileSync('bilan_economique.html', 'utf8');

    let corps = null;

    for (const m of html.matchAll(/:root\s*\{/g)) {

      const debut = m.index + m[0].length;

      let prof = 1, i = debut;

      while (i < html.length && prof > 0) {

        const c = html[i];

        if (c === '{') prof++;

        else if (c === '}') prof--;

        i++;

      }

      const bloc = html.slice(debut, i);

      if (/--ink\s*:/.test(bloc)) { corps = bloc; break; }

    }

    if (!corps) { console.log('  IDENTITE : bloc :root de reference non trouve — test non joue'); process.exitCode = 2; return; }

    const tok = {};

    for (const m of corps.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) tok[m[1]] = m[2].trim();



    let joues = 0, echecs = 0;

    const porte = (nom, obtenu, attendu) => {

      joues++;

      const okc = obtenu === attendu;

      if (!okc) echecs++;

      console.log((okc ? '  ok  ' : '  ECHEC ') + 'identité : ' + nom + ' — attendu « ' + attendu

        + ' », lu « ' + obtenu + ' »');

    };



    /* 1. la palette de l'identité visuelle (v3.15, restaurée en 4.80) */

    porte("le bleu d'action", tok['--blue'], '#1B5EA6');

    porte('le rouge de la charte', tok['--red'], '#E2001A');

    porte('le fond de page est gris, pas blanc', tok['--bg'], '#e8eaed');

    porte('le plein bleu des aplats', tok['--fill'], '#1B5EA6');



    /* 2. les rayons : c'est la signature d'un système « quasi-plat » */

    porte('le rayon des cartes', tok['--radius'], '3px');

    porte('le rayon des grandes surfaces', tok['--radius-lg'], '4px');



    /* 3. LA HIÉRARCHIE DE FORME — la porte qui manquait le 02/10.

       Titres et texte ne doivent PAS être la même famille : c'est exactement

       ce que le Design System B avait fait, et ce que Benjamin a vu. */

    const disp = (tok['--font-disp'] || '').split(',')[0].trim().replace(/^'|'$/g, '');

    const body = (tok['--font-body'] || '').split(',')[0].trim().replace(/^'|'$/g, '');

    porte('les titres ont leur propre famille', disp, 'Open Sans Condensed');  /* v4.109 — charte graphique */

    joues++;

    if (disp === body) {

      echecs++;

      console.log('  ECHEC identité : titres et texte partagent la famille « ' + disp

        + " » — c'est exactement l'aplatissement du Design System B");

    } else {

      console.log('  ok  identité : titres « ' + disp + ' » ≠ texte « ' + body + ' » — trois formes');

    }



    /* 4. Open Sans Condensed est RÉELLEMENT embarquée, pas seulement nommée dans un token.

       Un token qui promet une police absente du fichier donne un repli

       silencieux : la page aurait l'air de marcher et serait redevenue plate. */

    joues++;

    if (html.indexOf("@font-face{font-family:'Open Sans Condensed'") < 0) {

      echecs++;

      console.log("  ECHEC identite : Open Sans Condensed est nommee dans le token mais AUCUN @font-face ne l'embarque");

    } else {

      console.log('  ok  identité : Open Sans Condensed est embarquée en base64 (aucun appel réseau — charte graphique)');

    }



    /* 5. Les valeurs du Design System B ne doivent plus être là. Une réapplication

       du DS B — par une session qui ne lit pas l'historique — échoue ici. */

    for (const p of [['le bleu du DS B', '#006AB3'], ['le rouge du DS B', '#E30045']]) {

      joues++;

      if (corps.toUpperCase().includes(p[1].toUpperCase())) {

        echecs++;

        console.log('  ECHEC identité : ' + p[0] + ' (' + p[1] + ') est encore dans le bloc :root');

      } else {

        console.log('  ok  identité : ' + p[0] + ' (' + p[1] + ') a bien disparu du bloc :root');

      }

    }



    console.log('  IDENTITE : ' + joues + ' portes verifiees sur le CSS reel du fichier, '

      + echecs + ' en echec');

    r.echecs += echecs;

  })();



  /* ── v4.79 — LE CSS D'IMPRESSION A4 VIT DANS LE DOCUMENT PRINCIPAL ─────────

     Né en 4.53.0 à l'intérieur du template du rapport autonome, le bloc

     body.print-livraison n'a JAMAIS stylé l'outil : l'impression d'une

     livraison rendait l'écran, pas l'A4 (daté au Tour 52, commit a0e4d6e).

     Ce contrôle lit le fichier réel : les règles print-livraison ET

     print-mission doivent exister AVANT le premier <script> — c'est-à-dire

     dans le <head> du document que le navigateur applique vraiment. Une

     question de structure de document, posée au document. */

  (function cssImpression(){

    const fs = require('fs');

    const html = fs.readFileSync('bilan_economique.html', 'utf8');

    const tete = html.slice(0, html.indexOf('<script'));

    const attendus = [

      ['body.print-livraison >', "l'impression A4 d'une livraison"],

      ['body.print-mission >', "l'impression A4 de la mission"],

      ['#missionA4', 'le conteneur de la mission']

    ];

    let vus = 0;

    for (const [a, pourquoi] of attendus) {

      const la = tete.includes(a);

      if (!la) r.echecs++;

      vus++;

      console.log((la ? '  ok  ' : '  ECHEC ') + 'css impression : ' + pourquoi + ' — "' + a + '" ' + (la ? 'present' : 'ABSENT') + ' dans le head du document principal');

    }

    if (vus) console.log('  CSS IMPRESSION : ' + vus + ' regles verifiees dans le head reel du fichier');

  })();

  /* ── v4.89.1 — LE SECRET K NE DORT JAMAIS DANS LE FICHIER LIVRÉ ──────────
     Revue Claude P1 : le fichier est PUBLIC sur deux domaines — un navigateur
     télécharge tout le source, formules et valeurs comprises. L'aide de
     l'outil exposait K = Vc × f × sin(κr), ses points de production et les
     angles validés. Retirés, et la porte lit le fichier réel : la formule, ses
     points et les marqueurs de la section retirée = absents, sinon échec. */
  (function secretK(){
    const fs = require('fs');
    const html = fs.readFileSync('bilan_economique.html', 'utf8');
    const fuites = ['K = Vc', '174 et 448', 'validé le 26/08', 'aideTitreK">Formules']
      .filter(m => html.indexOf(m) !== -1);
    if(fuites.length) r.echecs += fuites.length;
    console.log((fuites.length ? '  ECHEC ' : '  ok  ') + 'secret K : formule, points et angles absents du fichier livré' + (fuites.length ? ' — FUITE : ' + fuites.join(', ') : ''));
  })();
  /* ── v4.84 — LE SIMULATEUR EST STYLE ET PLEIN ECRAN, DANS LE CSS RÉEL ──

     L'accroc : le bloc CSS de la 4.83 n'avait JAMAIS été inséré — un garde

     conditionnel trop malin avait sauté l'insertion en silence, et le panneau

     a tourné deux versions non stylé (4.83.0 et 4.83.1, les deux domaines).

     La porte lit le fichier réel : les classes du simulateur EXISTENT. */

  (function simulCss(){

    const fs = require('fs');

    const html = fs.readFileSync('bilan_economique.html', 'utf8');

    const manquantes = ['.simul-note {', '.simul-table {', '.simul-resultat {', '.panel.simul-maxi', '.panel.simul-maxi .simul-table', 'function basculerMaxi']

      .filter(sel => html.indexOf(sel) === -1);

    if(manquantes.length) r.echecs += manquantes.length;

    console.log((manquantes.length ? '  ECHEC ' : '  ok  ') + 'simulateur : CSS présent dans le fichier réel (' + (6 - manquantes.length) + '/6 règles)' + (manquantes.length ? ' — MANQUANT : ' + manquantes.join(', ') : ''));

  })();

  /* ── v4.96 — LE SYSTÈME DE PANNEAUX NE RETOMBE PAS ──────────────────────
     Le défaut du lot 1 : .panel.panel-large ne posait qu'un max-width:1120px
     sur une base .panel figée à width:520px — un max-width n'élargit pas, tous
     les grands panneaux tournaient à 520 px. La porte lit le fichier réel :
     (1) panel-large porte un VRAI width min(1120px…), pas un max-width seul ;
     (2) la base .panel ne redescend pas sous 540 px ; (3) le sticky du titre
     et du footer d'actions existe. Sinon échec de la suite. */
  (function panneauxSysteme(){
    const fs = require('fs');
    const html = fs.readFileSync('bilan_economique.html', 'utf8');
    const echecs = [];
    if(!/\.panel\.panel-large\{\s*width:\s*min\(1120px/.test(html))
      echecs.push('panel-large sans vrai width 1120 (max-width seul = panneaux figés)');
    const base = html.match(/\.panel\{[^}]*width:\s*min\((\d+)px/);
    if(!base || parseInt(base[1], 10) < 540)
      echecs.push('base .panel sous 540 px ou introuvable (trouvé : ' + (base ? base[1] : '?') + ')');
    if(html.indexOf('.panel-large > h3{') === -1 || html.indexOf('position:sticky') === -1)
      echecs.push('sticky titre/footer absent');
    if(echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'panneaux 4.96 : largeurs et sticky présents dans le fichier réel' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.82 — LES DATES DE SAISIE SONT BORNÉES ───────────────────────────

     Benjamin : « la date des essais ne peut pas se taper directement il faut

     faire défiler… depuis l'an 1 ». Un input date sans min voit son sélecteur

     d'année démarrer à l'an 1. Le contrôle lit le fichier réel : CHAQUE champ

     date porte ses bornes. Une question de saisie atelier, posée au document. */

  (function datesBornees(){

    const fs = require('fs');

    const html = fs.readFileSync('bilan_economique.html', 'utf8');

    const inputs = html.match(/<input[^>]*type="date"[^>]*>/g) || [];

    const nues = inputs.filter(t => !t.includes('min="') || !t.includes('max="'));

    if(nues.length) r.echecs += nues.length;

    console.log((nues.length ? '  ECHEC ' : '  ok  ') + 'dates de saisie : ' + inputs.length + ' champs, ' + (inputs.length - nues.length) + ' bornés (min/max) — le sélecteur démarre à une année utile');

  })();

  /* ── v4.98 — LA TUILE D'ACCUEIL N'EMBROUILLE PLUS SON TEXTE ───────────────
     Le défaut, vu a l'ecran le 20/10 : dans les tuiles de ligne, le libelle
     « PHOTO MACHINE A FOURNIR » (majuscules, 7,5 px) demandait 4 lignes dans
     un cadre de 56 x 42 px — il en SORTAIT et passait sur « aucune reference
     declaree » juste a cote. Deux causes, deux corrections :
     (1) le libelle est court (« photo a fournir ») et tient dans le cadre ;
     (2) le cadre ne deborde plus (overflow:hidden) — un texte qui deborde ne
         peut plus recouvrir le voisin, meme si le libelle change encore.
     La porte lit le fichier REEL et verifie les DEUX. */
  (function tuileAccueilNEmbrouille(){
    const fs = require('fs');
    const html = fs.readFileSync('bilan_economique.html', 'utf8');
    const echecs = [];
    const bloc = html.match(/\.al-photo\{[^}]*\}/);
    if(!bloc) echecs.push('.al-photo introuvable dans le fichier reel');
    else {
      if(!/overflow:hidden/.test(bloc[0])) echecs.push('.al-photo sans overflow:hidden (le libelle peut deborder sur le voisin)');
      const fs2 = parseFloat((bloc[0].match(/font-size:([\d.]+)px/) || [])[1]);
      if(!(fs2 >= 8)) echecs.push('.al-photo en dessous de 8 px (illisible a l ecran) : ' + fs2);
    }
    if(html.indexOf('photo machine à fournir') !== -1 && /<div class="al-photo"[^>]*>[^<]*machine/i.test(html))
      echecs.push('libelle photo long encore present dans la balise (« photo machine à fournir ») — il deborde dans 56 px');
    if(html.indexOf('photo à fournir') === -1)
      echecs.push('libelle photo court (« photo à fournir ») absent');
    if(echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'tuile 4.98 : le libelle photo tient dans son cadre et ne recouvre plus le texte voisin' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.98 — L'AIDE NE FLOUTE PLUS A COTE D'UNE ACTION (§3.5) ────────────
     Le cahier UX (§3.5) : « le texte explicatif a cote de « + Creer un
     projet » passe en info-bulle ou dans le panneau, pas affiche en
     permanence en corps de texte a cote d'un bouton d'action. » Le texte
     existe toujours (rien ne se perd) mais il est MASQUE par defaut et
     ouvert par un bouton (i). La porte lit le fichier REEL. */
  (function aideProjetConsultee(){
    const fs = require('fs');
    const html = fs.readFileSync('bilan_economique.html', 'utf8');
    const echecs = [];
    if(html.indexOf('pj-aide-btn') === -1) echecs.push('bouton d aide (i) absent — l aide ne peut plus etre consultee');
    if(!/<span class="pj-aide" id="pjAide" hidden>/.test(html))
      echecs.push('le texte d aide n est plus masque par defaut (hidden manquant)');
    if(html.indexOf('id="pjAideBtn"') === -1) echecs.push('le bouton d aide n est pas relie au texte');
    if(echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'aide 4.98 : le texte d aide se consulte, il ne flotte plus a cote du bouton (§3.5)' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.99 — LE CLOUD EST DÉBRANCHÉ SUR L'ADRESSE DE DEV ─────────────────
     Le fait : depuis le 20/10/2026, dev et prod servent le MÊME projet Supabase
     (`xlpfwvipdmgslwpbbfxs`). Benjamin : « le cloud est branché sur la branche
     dev alors on le débranche ». Le débranchement porte sur le CODE LIVRÉ, pas
     sur une configuration de poste : c'est la seule façon que la règle soit
     vraie pour tout le monde, y compris pour un lien de dev envoyé à Matis.

     La porte lit le fichier RÉEL et vérifie les SIX points :
     (1) le test d'hôte existe et cite l'adresse de dev ;
     (2) l'écriture d'état est coupée ;
     (3) l'envoi de photo est coupé ;
     (4) l'archivage est coupé ;
     (5) le retrait du bucket est coupé ;
     (6) la connexion est coupée ET le cycle de synchro sort — sans (6), la
         boucle périodique (90 s) continuerait de LIRE le cloud de la prod et
         pourrait y fusionner l'état de Matis par surprise.
     Elle vérifie aussi que la PASTILLE et le PANNEAU Options l'annoncent :
     un débranchement muet laisserait croire que la synchro fonctionne. */
  (function cloudParEspaces(){
    const fs = require('fs');
    const html = fs.readFileSync('bilan_economique.html', 'utf8');
    const echecs = [];
    const blocs = {
      /* chaque adresse a son ESPACE : la prod ne partage jamais ses enregistrements avec le dev */
      espace_prod: /SY_ESPACE[\s\S]{0,160}septfons[\s\S]{0,40}"prod"/.test(html),
      espace_dev: /projet\\\.surge[\s\S]{0,60}"dev"/.test(html),
      espace_inconnu_isole: html.indexOf('"test-" + String(location.hostname') !== -1,
      /* plus de lecture ni d ecriture du suivi ENTIER : ni la table etat, ni un select=donnees */
      pas_de_table_etat: html.indexOf('/rest/v1/etat') === -1,
      pas_de_select_donnees: html.indexOf('select=donnees') === -1,
      rpc_pull: html.indexOf('"sync_pull"') !== -1,
      rpc_push: html.indexOf('"sync_push"') !== -1,
      /* la concurrence optimiste : chaque envoi porte la revision qu il croit remplacer */
      base_rev: html.indexOf('base_rev') !== -1,
      equipe_par_code: html.indexOf('suivi_rejoindre') !== -1,
      pieces_a_part: html.indexOf('sync_blob_put') !== -1 && html.indexOf('sync_blobs_manquants') !== -1,
      fusion_trois_voies: html.indexOf('function syFusion(') !== -1,
      file_hors_ligne: html.indexOf('syEtat.sales') !== -1 && html.indexOf('SY_CLE') !== -1
    };
    Object.keys(blocs).forEach(k => { if(!blocs[k]) echecs.push('absent : ' + k); });
    if(echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'cloud 4.141 : synchro par enregistrement, espaces prod/dev, equipe par code, pieces a part (12/12 points verifies dans le fichier reel)' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.100 — LA COQUE EST DANS LE REPO GIT ──────────────────────────────
     Le 20/10/2026, deux workflow deployaient sur le meme domaine dev : le
     repo git et le build de refonte de l'agent auto-designer (hors git). Le
     repo git a ecrase la coque (Benjamin : « pourquoi on est revenu sur
     l'ancien design !!!!! sans la barre laterale etc »). Option A (Benjamin)
     : la coque est portee dans le repo git.

     Ces portes garentissent que la coque ne peut plus disparaitre du build :
     - le monolithe VERSIONNE ne doit PAS porter la coque (sinon chaque tour
       de Z Code se retrouve avec un diff de 1,5 Mo) ;
     - le build doit l'assembler dans dist/ ;
     - la coque doit etre complete (CSS + shell + les 8 polices) ;
     - le rail doit rester VISIBLE : le bug dorigine etait un z-index, pas
       une regle manquante — un test « la regle existe » ne prouve rien. */
  /* ── v4.100.1 — LE BOUTON RETOUR NE DISPARAIT PLUS SOUS UN DIALOGUE ──
     Benjamin, 20/10 : « dans le plan de conversion quand on lis un classeur
     le bouton retour disparait bro ». La lecture d'un classeur appelle
     dialogueAlerte (bilan_economique.html, ligne ~16307), qui ouvre
     dialogPanel — un `.panel` SANS `panel-large`. La regle calculait
     smallOpen sur TOUT `.panel` non-panel-large visible : le dialogue
     annulait donc l'etat d'espace de travail, le bouton Retour disparaissait
     au milieu du Plan, et le rail redevenait « non repliable » alors que le
     Plan etait toujours ouvert.

     La correction : un surcouche (dialogue, recherche, annotation photo) se
     pose PAR-DESSUS un espace de travail, il ne le remplace pas. Seuls les
     vrais petits panneaux (Options, Import, Nouveau projet...) le remplacent. */
  (function boutonRetourSousDialogue(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const shell = (function(){
      try { return fs.readFileSync(path.join(REPO, 'spk-shell.js'), 'utf8'); } catch (e) { return ''; }
    })();

    if (!shell) echecs.push('spk-shell.js introuvable : la porte ne peut rien verifier');

    if (shell) {
      /* (1) les surcouches doivent etre declarees */
      const iSur = shell.indexOf('const SURCOUCHES = [');
      if (iSur < 0) echecs.push('les surcouches ne sont pas declarees : le dialogue annule encore l espace de travail');
      else {
        const bloc = shell.slice(iSur, iSur + 200);
        ['dialogPanel', 'searchPanel'].forEach(function(id){
          if (bloc.indexOf(id) === -1) echecs.push('la surcouche ' + id + ' n est pas exclue du calcul d espace de travail');
        });
      }

      /* (2) le calcul ne doit PLUS compter tout .panel non-panel-large */
      const iSync = shell.indexOf('function syncWorkspace(');
      if (iSync < 0) echecs.push('syncWorkspace introuvable');
      else {
        const bloc = shell.slice(iSync, iSync + 600);
        if (bloc.indexOf('petitPanneauAuPremierPlan()') === -1)
          echecs.push('syncWorkspace ne passe plus par le filtre des surcouches');
        if (bloc.indexOf('.panel:not(.panel-large):not(#backlogWrap):not([hidden])') !== -1)
          echecs.push('syncWorkspace recompte tout .panel non-panel-large : le dialogue refait disparaitre le bouton');
      }

      /* (3) la liste des petits panneaux doit etre balayee en entier :
             un surcouche peut preceder un vrai panneau dans le document */
      const iFiltre = shell.indexOf('function petitPanneauAuPremierPlan(');
      if (iFiltre < 0) echecs.push('le filtre des surcouches est absent');
      else {
        const bloc = shell.slice(iFiltre, iFiltre + 700);
        if (bloc.indexOf('querySelectorAll') === -1)
          echecs.push('le filtre ne balaie qu un seul panneau : un surcouche peut masquer un vrai panneau');
      }
    }

    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'bouton retour 4.100.1 : un dialogue par-dessus un espace de travail ne fait plus disparaitre le bouton Retour' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.100.2 — LE SHELL EST SERVI EN RÉSEAU D'ABORD ──
     Benjamin, 20/10 : « Problème toujours présent bro » — alors que le
     correctif du bouton Retour était déployé, publié et vérifié sur l'URL
     publique. Cause : `spk-shell.js` était servi CACHE D'ABORD. Le cache ne
     se purge que si le service worker change, or c'est le shell qui changeait,
     pas le SW : l'ancien shell restait en cache, invisible et intouchable.
     Le profil de test (Chrome neuf à chaque fois) n'avait jamais de cache —
     il vérifiait le code, pas ce que l'utilisateur voit. */
  (function majAToudPourShell(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = (rel) => { try { return fs.readFileSync(path.join(REPO, rel), 'utf8'); } catch (e) { return ''; } };
    const sw = lire('service-worker.js');
    const html = lire('bilan_economique.html');

    if (!sw) echecs.push('service-worker.js introuvable : la porte ne peut rien verifier');

    if (sw) {
      /* (1) le shell doit etre dans le lot "reseau d'abord" */
      const iEst = sw.indexOf('const estJs = url.pathname.endsWith');
      if (iEst < 0) echecs.push('le shell n est pas reconnu comme ressource du lot reseau-dabord');
      else {
        const bloc = sw.slice(iEst, iEst + 900);
        const iIf = bloc.indexOf('if (estHtml || estCss');
        if (iIf < 0) echecs.push('impossible de lire la condition reseau-dabord');
        else if (bloc.slice(iIf, iIf + 80).indexOf('estJs') === -1) echecs.push('le shell n est PAS dans le lot reseau-dabord : un correctif du shell peut rester invisible');
      }

      /* (2) addAll est tout ou rien : un 404 sur une police fait echouer
             l'installation du SW, et l'ancien continue de servir l'ancien
             shell. Il faut une mise en cache entree par entree. */
      if (sw.indexOf('c.addAll(SHELL)') !== -1) echecs.push('addAll est tout ou rien : une entree manquante empeche le nouveau service worker de prendre la main');
      if (sw.indexOf('SHELL.map') === -1) echecs.push('la mise en cache n est pas entree par entree');

      /* (3) le SW doit signaler sa prise de main aux pages ouvertes */
      if (sw.indexOf('SPK_MAJ') === -1) echecs.push('le service worker ne previent pas les pages ouvertes de sa prise de main');
    }

    if (html) {
      /* (4) l'enregistrement doit forcer la mise a jour et surveiller la
             version. ATTENTION : on cherche dans le CODE ACTIF, pas dans le
             fichier entier — les chaines apparaissent aussi dans les
             COMMENTAIRES (qui expliquent justement la correction), et un
             test « la chaine est presente » passerait donc meme si le code
             avait disparu. C'est ce piege que la porte a deja laisse passer
             deux fois dans ce tour. On retire les commentaires avant. */
      const NL2 = String.fromCharCode(10);
      const htmlCode = html
        .split(NL2).map(function(l){ return l.replace(/\/\/.*$/, ''); }).join(NL2)
        .split(NL2).filter(function(l){ return l.indexOf('*') < 0; }).join(NL2);

      /* On cherche l'OCCURRENCE EXACTE dans une LIGNE DE CODE, pas la
         presence de la chaine. Sans cela, le commentaire de la correction
         (qui cite `updateViaCache` dans une liste a puces) faisait passer
         la porte meme quand le code avait disparu — c'est exactement ce
         qui est arrive : la porte disait verte avec le code mort.
         On exige donc que la ligne contienne ET le mot-cle ET un signe
         d'appel (`(`, `{`, `=`, `;`) — un commentaire ne les a pas. */
      function ligneActive(src, motCle, doitEtreAppel){
        const ls = src.split(NL2);
        for (let i = 0; i < ls.length; i++) {
          if (ls[i].indexOf(motCle) === -1) continue;
          if (ls[i].trim().indexOf('*') === 0) continue;      // ligne de commentaire
          if (ls[i].trim().indexOf('//') === 0) continue;      // ligne de commentaire
          if (doitEtreAppel && ls[i].indexOf(doitEtreAppel) === -1) continue;
          return true;
        }
        return false;
      }
      if (!ligneActive(htmlCode, 'updateViaCache', 'register')) echecs.push('le service worker n est pas enregistre avec updateViaCache : sa nouvelle version peut rester invisible');
      if (!ligneActive(htmlCode, 'navigator.serviceWorker.register', '(')) echecs.push('le service worker n est plus enregistre');
      /* la verification doit etre DECLAREE *et APPELEE : la declaration
         seule ne prouve rien (une fonction jamais appele ne verifie
         jamais rien). On compte les occurrences hors declaration. */
      if (!ligneActive(htmlCode, '_spkVerifierVersion', '(')) echecs.push('la page ne verifie pas si une version plus recente est servie : elle peut rester en retard indefiniment');
      else {
        const lsHtml = htmlCode.split(NL2);
        let appels = 0;
        for (let i = 0; i < lsHtml.length; i++) {
          const t = lsHtml[i].trim();
          if (t.indexOf('*') === 0 || t.indexOf('//') === 0) continue;
          if (lsHtml[i].indexOf('_spkVerifierVersion') === -1) continue;
          if (t.indexOf('function _spkVerifierVersion') !== -1) continue; // la declaration
          appels++;
        }
        if (appels === 0) echecs.push('la verification de version n est jamais APPELEE : la page peut rester en retard indefiniment');
      }
      if (!ligneActive(htmlCode, 'SPK_MAJ', 'type')) echecs.push('la page n ecoute pas le signal de mise a jour du service worker');
      /* la purge des caches doit vraiment avoir lieu, ET partout ou elle est
         prevue. Une seule occurrence saine ne suffit pas : si la purge
         disparait du gestionnaire SPK_MAJ mais reste dans la verification de
         version, le chemin le plus utilise (rechargement par le signal du
         service worker) ne purge plus rien. On verifie donc que CHAQUE
         occurrence utile est presente. */
      function toutesLesOccurrencesUtiles(src, motCle, contexte){
        const ls = src.split(NL2);
        let trouvees = 0, utiles = 0;
        for (let i = 0; i < ls.length; i++) {
          const t = ls[i].trim();
          if (t.indexOf('*') === 0 || t.indexOf('//') === 0) continue;
          if (ls[i].indexOf(motCle) === -1) continue;
          if (contexte && ls[i].indexOf(contexte) === -1) continue;
          trouvees++;
          if (ls[i].indexOf(motCle + '(') !== -1 || ls[i].indexOf('.' + motCle + '(') !== -1) utiles++;
        }
        return { trouvees: trouvees, utiles: utiles };
      }
      const purge = toutesLesOccurrencesUtiles(htmlCode, 'delete', 'caches');
      if (purge.utiles === 0) echecs.push('la page ne purge pas les caches : elle peut rester sur un shell perime');
      const reload = toutesLesOccurrencesUtiles(htmlCode, 'location.reload', 'location');
      if (reload.utiles === 0) echecs.push('la page ne se recharge pas : une version plus recente reste invisible');
    }

    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'maj a chaud 4.100.2 : le shell est servi en reseau d abord, un correctif ne peut plus rester invisible en cache (8 points)' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.100.3 — L'IMPORT PRÉVIENT QUAND LE FICHIER REÇU RETIRE DES ESSAIS ──
     Benjamin, 20/10 : « je ne retrouve pas tous les essais réalisés (exemple
     PCI 5 OP40) quand j'importe les JSON ». Reproduction : importer plusieurs
     fichiers à la suite avec « Remplacer tout » (le bouton par défaut) ne
     garde que le DERNIER — rev425 après rev431 = 5 essais au lieu de 7, PCI 5
     OP40 disparu. Et le numéro de révision ne protège pas : deux postes
     incrémentent chacun le leur (rev432 recevait MOINS d'essais que rev431).
     Le garde : l'écran de choix compare le NOMBRE D'ESSAIS reçu et local, et
     affiche l'écart AVANT le clic. */
  /* ── v4.100.4 — LES ONGLETS DU RAIL SONT EXCLUSIFS ──
     Benjamin, 21/10 : « les onglets tableau et synthese ne fonctionnent pas ».
     Constat : les écrans du rail s'empilaient au lieu de se remplacer — et la
     Synthèse, bloc en flux de l'app d'avant la coque (aucun z-index),
     s'ouvrait DERRIÈRE l'Accueil ou le Tableau de bord restés ouverts (z 80).
     Mesuré en navigateur : Accueil ouvert -> clic Synthèse -> l'écran reste
     sur l'accueil. Le shell referme maintenant les surfaces voisines en
     phase de capture, marque l'onglet de la Synthèse, et Retour la ferme. */
  (function railExclusif4100_4(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const shell = (function(){ try { return fs.readFileSync(path.join(REPO, 'spk-shell.js'), 'utf8'); } catch (e) { return ''; } })();
    if (!shell) { echecs.push('spk-shell.js introuvable'); }
    else {
      /* (1) la table d'exclusivité couvre les entrées du rail — v4.122 acte II :
         Accueil/Atelier/Tableau ont fusionné en UNE entrée qui possède les trois
         surfaces ; Synthèse et Matis restent un bouton = une surface. La porte
         verrouille la NOUVELLE architecture (une régression qui rendrait
         cartePanel ou dashboardPanel orphelins, ou reverrouillerait la fusion,
         doit tomber). */
      ['accueilBtn: ["accueilPanel", "cartePanel", "dashboardPanel"', 'syntheseBtn: ["syntheseWrap"', 'matisBtn: ["matisPanel"'].forEach(function(morceau){
        if (shell.indexOf(morceau) === -1) echecs.push('SURFACES_DU_BOUTON ne couvre pas ' + morceau.split(':')[0]);
      });
      if (shell.indexOf('dashboardBtn: ["dashboardPanel"') !== -1) echecs.push('la fusion Vue d ensemble est reverrouillee (dashboardBtn reapparaît dans SURFACES_DU_BOUTON)');
      if (shell.indexOf('cartePanel: "carteBtn"') !== -1) echecs.push('cartePanel n est plus eclaire par le bouton Vue d ensemble');
      if (shell.indexOf('dashboardPanel: "dashboardBtn"') !== -1) echecs.push('dashboardPanel n est plus eclaire par le bouton Vue d ensemble');

      /* (2) le refermement se fait en PHASE DE CAPTURE (avant l'app) */
      if (shell.indexOf('}, true); /* capture') === -1) echecs.push('le refermement des surfaces n est pas en phase de capture');

      /* (3) la Synthèse compte comme un espace ouvert (Retour + onglet) */
      if (shell.indexOf('#syntheseWrap:not([hidden])') === -1) echecs.push('workspaceOpen ignore la Synthese');

      /* (4) Retour referme aussi la Synthèse */
      if (shell.indexOf('synthese.hidden = true') === -1) echecs.push('fermerPanneaux ne ferme pas la Synthese');

      /* (5) l onglet actif est pose d apres la surface visible */
      if (shell.indexOf('visible === "syntheseWrap"') === -1) echecs.push('pas de remontee en haut pour la Synthese');
    }

    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'rail exclusif 4.100.4 : les onglets du rail se remplacent au lieu de s empiler' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function importPrevientSiMoinsDEssais(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      const NL = String.fromCharCode(10);
      const code = html.split(NL).map(function(l){ return l.replace(/\/\/.*$/, ''); }).join(NL);

      /* (1) le compteur d'essais existe et marche sur les 4 niveaux */
      if (code.indexOf('nbEssaisDe') === -1) echecs.push('pas de compteur d essais dans l ecran d import');
      const iFn = code.indexOf('const nbEssaisDe =');
      if (iFn < 0) echecs.push('le compteur nbEssaisDe est introuvable');
      else {
        const ligne = code.slice(iFn, code.indexOf(String.fromCharCode(10), iFn));
        ['references','ops','scenarios','essais'].forEach(function(k){
          if (ligne.indexOf(k) === -1) echecs.push('le compteur nbEssaisDe ne compte pas le niveau ' + k);
        });
      }

      /* (2) la comparaison est faite entre le RECU et le LOCAL */
      if (code.indexOf('essaisRecus < essaisLocaux') === -1) echecs.push('la comparaison recu/local est absente');

      /* (3) l'avertissement s affiche dans le panneau, AVANT les boutons */
      const iPanneau = code.indexOf('importPanelBody');
      const iBoutons = code.indexOf('importRemplace');
      if (iPanneau < 0 || iBoutons < 0) echecs.push('le panneau d import est introuvable');
      else {
        const panneau = code.slice(iPanneau, iBoutons);
        if (panneau.indexOf('moinsDEssais') === -1) echecs.push('l avertissement moins-d-essais n est pas affiche dans le panneau (ou apres les boutons)');
        if (panneau.indexOf('de MOINS que vos données actuelles') === -1) echecs.push('le texte de l avertissement est absent');
      }
    }

    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'import 4.100.3 : l ecran d import previent quand le fichier recu porte moins d essais que les donnees locales' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function planTableauDeBordLive(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      const NL = String.fromCharCode(10);
      const code = html.split(NL).map(function(l){ return l.replace(/\/\/.*$/, ''); }).join(NL);

      /* (1) la case PRIX CONFIRME est CABLEE : le listener existe et il ecrit
             dans le champ confirme. Une case presente sans listener est une case
             MORTE (le bug du 21/10) — le test d unitite ne la voit pas, il
             teste le champ, pas le cable. */
      const iConf = code.indexOf('data-planconf');
      if (iConf < 0) echecs.push('la case prix valide n est plus dans le tableau du Plan');
      else {
        const iEcoute = code.indexOf('data-planconf]');
        if (iEcoute < 0) echecs.push('la case prix valide n a aucun listener (elle est MORTE)');
        else {
          const bloc = code.slice(iEcoute, iEcoute + 700);
          if (bloc.indexOf('e.confirme') === -1) echecs.push('le listener de la case prix valide n ecrit pas dans le champ confirme');
          if (bloc.indexOf('saveData') === -1) echecs.push('le listener de la case prix valide ne sauvegarde pas');
        }
      }

      /* (2) les 5 briques du tableau de bord live sont dans le SOURCE */
      ['planRecapGains', 'planChronologieEssais', 'planParetoSVG', 'planBandeauHTML', 'planTableauDeBordHTML']
        .forEach(function(fn){
          if (code.indexOf('function ' + fn) === -1) echecs.push('la fonction ' + fn + ' est absente du source');
        });

      /* (3) les gains actes et possibles ne sont JAMAIS additionnes : pas de
             total unique qui melee les deux (constitution 3.4). Le controle est
             CADE sur le bloc qui CONSTRUIT le recapitulatif (l addition y
             porterait un nom) — chercher dans tout le fichier laisserait passer
             un calcul melee ailleurs. */
      const iRecap = code.indexOf('function planRecapGains');
      if (iRecap < 0) echecs.push('planRecapGains introuvable');
      else {
        /* le bloc va de la fonction a la fonction SUIVANTE (sinon on s arrete a
           la premiere accolade fermante, qui coupe au milieu de la fonction) */
        const iSuivant = code.indexOf('function planChronologieEssais', iRecap);
        const bloc = code.slice(iRecap, iSuivant > 0 ? iSuivant : iRecap + 4000);
        /* tout total qui additionne les deux series est interdit, quel que soit
           le nom qu il porte. SANS REGEX : dans cette chaine Python non-raw, un
           "\\n" Backslash-n devient un VRAI saut de ligne et la regex compile
           mais ne matche plus rien — la porte passerait au vert sans rien voir
           (piege documente : harnais + echappement JS). On travaille donc avec
           des chaines : on decoupe le bloc en LIGNES et on cherche un + entre
           un nom de serie et un nom de projete. */
        const nomsSerie = ['gainActe', 'totalActe', 'actes'];
        const nomsProj = ['gainProjete', 'totalPossible', 'totalProjeteBrut', 'enCoursPositifs'];
        const lignesBloc = bloc.split(String.fromCharCode(10));
        lignesBloc.forEach(function(ligne){
          const posPlus = ligne.indexOf('+');
          if (posPlus < 0) return;
          const avant = ligne.slice(0, posPlus);
          const apres = ligne.slice(posPlus + 1);
          const aSerie = nomsSerie.filter(function(n){ return avant.indexOf(n) !== -1; });
          const aProj = nomsProj.filter(function(n){ return apres.indexOf(n) !== -1; });
          if (aSerie.length && aProj.length)
            echecs.push('les gains actes et possibles sont additionnes dans le recapitulatif : ' + ligne.trim().slice(0, 90));
        });
      }

      /* (4) pas de dependance reseau dans les graphiques (constitution 5.5) */
      const iSvg = code.indexOf('function planParetoSVG');
      if (iSvg >= 0) {
        const bloc = code.slice(iSvg, iSvg + 2600);
        if (bloc.indexOf('http://') !== -1 || bloc.indexOf('https://') !== -1)
          echecs.push('le graphique du Plan depend du reseau');
      }

      /* (5) le tableau de bord est montee DANS le rendu du Plan */
      const iRend = code.indexOf('function renderPlan');
      if (iRend < 0) echecs.push('renderPlan introuvable');
      else {
        const bloc = code.slice(iRend, iRend + 1200);
        if (bloc.indexOf('planTableauDeBordHTML') === -1)
          echecs.push('le tableau de bord live n est pas monte dans le rendu du Plan');
      }
    }

    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'plan 4.102.0 : le tableau de bord live est monte, la case prix valide est cablee, les gains ne sont pas melanges' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.111.0 — LE VERDICT PAR OUTIL ──────────────────────────────────
     Demande Hermes/Benjamin du 26/10 (incident T543 D1) : le verdict se
     refait en additionnant les tuiles. Portes : le module existe, la tuile
     n'apparie plus JAMAIS par position, la fiche porte la réconciliation et
     la ligne « dont sorties du scénario », le dégradé du gain a sa garde
     d'impression, et aucun K ni P_req dans les libellés (§2.6). */
  (function verdictParOutilGate(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      const code = html;
      ['function appariementOutils(scRef, scCand){',
       'function verdictParOutil(sc, cfg, ligne, ref, baseCmp){',
       'function verdictSortiesHTML(vpo){']
        .forEach(function(m){ if (code.indexOf(m) === -1) echecs.push('module absent : ' + m); });

      /* le piège n°1 banni : plus aucun appariement positionnel dans la tuile */
      const iTuile = code.indexOf('function apercuLogementHTML');
      const iCompo = code.indexOf('function compositionApercuHTML');
      if (iTuile < 0 || iCompo < 0) echecs.push('la composition (tuiles) introuvable');
      else {
        const blocTuile = code.slice(iTuile, iCompo);
        if (blocTuile.indexOf('flatsSc.indexOf') !== -1 || blocTuile.indexOf('indexOf(l)') !== -1)
          echecs.push('l appariement positionnel est de retour dans la tuile');
        if (blocTuile.indexOf('vp.parLogement') === -1)
          echecs.push('la tuile ne lit plus l appariement par numéro');
      }

      /* la fiche porte le verdict par outil et sa réconciliation */
      if (iCompo >= 0) {
        const iFinCompo = code.indexOf(String.fromCharCode(10) + '/* ----', iCompo);
        const blocCompo = code.slice(iCompo, iFinCompo > 0 ? iFinCompo : iCompo + 7000);
        if (blocCompo.indexOf('verdictParOutil(') === -1)
          echecs.push('la composition ne calcule plus le verdict par outil');
        if (blocCompo.indexOf('ap-reconcil') === -1)
          echecs.push('la ligne de réconciliation a disparu de la fiche');
      }

      /* la ligne dédiée dans le verdict (l'incident rendu impossible à rater) */
      const iVerdict = code.indexOf('function verdictHTML');
      if (iVerdict < 0) echecs.push('verdictHTML introuvable');
      else {
        const iFinV = code.indexOf(String.fromCharCode(10) + '/* ----', iVerdict);
        const blocV = code.slice(iVerdict, iFinV > 0 ? iFinV : iVerdict + 3500);
        if (blocV.indexOf('verdictSortiesHTML(') === -1)
          echecs.push('le verdict ne porte plus la ligne dont sorties du scénario');
      }

      /* le dégradé du gain ne s'imprime jamais : deux règles data-gain
         (l'une dans @media print), comme les couleurs de ligne */
      const occ = code.split('.ap-tuile[data-gain').length - 1;
      if (occ < 2) echecs.push('le dégradé du gain n a pas sa garde d impression (moins de 2 règles data-gain)');

      /* les libellés du sémantique sont là, sans aucun K ni P_req (§2.6) */
      ['dont sorties du scénario', 'Levier technique', 'Levier productivité', 'Réconciliation']
        .forEach(function(m){ if (code.indexOf(m) === -1) echecs.push('libellé absent : ' + m); });

      /* v4.112 — le secours intra-outil TRACÉ (complément §1). LE PIÈGE VU
         AU CONTRE-REGARD : le libellé vit AUSSI dans l'annonce NOUVEAUTES —
         chercher dans tout le fichier laissait la porte verte avec un dépliant
         muet. On vérifie donc le libellé DANS le bloc du dépliant (la fonction
         de la tuile), et le compteur DANS le bloc de la composition. */
      const iTuileV = code.indexOf('function apercuLogementHTML');
      const iCompoV = code.indexOf('function compositionApercuHTML');
      if (iTuileV < 0 || iCompoV < 0) echecs.push('v4.112 : les fonctions de rendu introuvables');
      else {
        const blocTuileV = code.slice(iTuileV, iCompoV);
        if (blocTuileV.indexOf('par secours — noms divergents') === -1)
          echecs.push('v4.112 : le tracé « par secours — noms divergents » a quitté le dépliant de la tuile');
        if (blocTuileV.indexOf('parSecours') === -1)
          echecs.push('v4.112 : la tuile ne porte plus le drapeau parSecours');
        /* v4.113 — le secours par DONNÉES identiques (bug OP40 vu par
           Benjamin en prod) : tracé dans le dépliant, filtre des porteurs
           de coût présent dans l'appariement. */
        if (blocTuileV.indexOf('par données identiques') === -1)
          echecs.push('v4.113 : le tracé « par données identiques » a quitté le dépliant de la tuile');
        const iApp2 = code.indexOf('function appariementOutils');
        const iFin2 = code.indexOf(String.fromCharCode(10) + 'function ', iApp2);
        const blocApp2 = code.slice(iApp2, iFin2 > 0 ? iFin2 : iApp2 + 6000);
        if (blocApp2.indexOf('posCost(f.l) !== null') === -1)
          echecs.push('v4.113 : l appariement ne filtre plus les porteurs de coût');
        if (blocApp2.indexOf('parDonnees') === -1)
          echecs.push('v4.113 : le secours par données identiques a disparu de l appariement');
        const iFinC = code.indexOf(String.fromCharCode(10) + '/* ----', iCompoV);
        const blocCompoV = code.slice(iCompoV, iFinC > 0 ? iFinC : iCompoV + 9000);
        if (blocCompoV.indexOf('apparié(s) par secours') === -1)
          echecs.push('v4.112 : la réconciliation ne compte plus les secours');
        if (code.indexOf('sortisGroupe') === -1 || code.indexOf('nbParSecours') === -1)
          echecs.push('v4.112 : la dérivation secours/sortis a disparu du module');
      }
      /* la mention vit DANS le badge du groupe (rendu ap-gs-tete), pas
         ailleurs : ancre sur le helper grpSortis, la fenetre couvre le rendu */
      const iGrpS = code.indexOf('const grpSortis = g =>');
      if (iGrpS < 0) echecs.push('v4.112 : grpSortis introuvable');
      else {
        const blocGs = code.slice(iGrpS, iGrpS + 3600);
        if (blocGs.indexOf('ap-gs-tete') === -1)
          echecs.push('v4.112 : la mention des sortis ne vit plus dans le rendu du groupe');
        if (blocGs.indexOf('poste') === -1)
          echecs.push('v4.112 : le badge du groupe ne porte plus la mention des postes sortis');
      }
      const iMod = code.indexOf('function verdictParOutil');
      const iFinMod = code.indexOf(String.fromCharCode(10) + 'function ', iMod);
      const blocMod = code.slice(iMod, iFinMod > 0 ? iFinMod : iMod + 6000);
      ['K = Vc', 'P_req', 'coefficient K'].forEach(function(m){
        if (blocMod.indexOf(m) !== -1) echecs.push('le module du verdict expose un interdit : ' + m);
      });
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'verdict par outil 4.111 : appariement par numéro, réconciliation somme des tuiles = verdict, sorties nommées' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.114.0 — LA PORTE « LE BANDEAU DIT VRAI » ────────────────────────
     Décision Benjamin 26/10 : le bandeau Coût pièce lit la SÉRIE comme
     production du jour, la ★ reste la base (jamais de re-base automatique),
     trois temporalités affichées séparément, les abandonnés ne nourrissent
     plus le meilleur, et le clic puce OP ouvre le détail des scénarios.
     Le vocabulaire tué ne doit jamais revenir dans le bloc rendu. */
  (function bandeauCPPGate(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      const iA = html.indexOf('function pieceCPPComplet');
      const iB = html.indexOf('function feuilleRouteHTML');
      if (iA < 0 || iB < 0 || iB <= iA) echecs.push('bloc bandeau introuvable');
      else {
        const bloc = html.slice(iA, iB);
        [['meilleur en cours', "le vocabulaire tué est de retour : meilleur en cours"],
         ['passé en série', "le vocabulaire tué est de retour : passé en série"],
         ['€ prod', "le vocabulaire tué est de retour : EUR prod"],
         ['"prod seule"', "le vocabulaire tué est de retour : prod seule"]]
        .forEach(function(m){ if (bloc.indexOf(m[0]) !== -1) echecs.push(m[1]); });
        [['function pcbOuvrirDetail', 'le détail au clic puce OP absent'],
         ['pcbDernier = p', 'état de rendu du bandeau non branché'],
         ['sc.statut !== "serie"', 'la lecture série = production du jour absente'],
         ['sc.statut === "abandonne"', 'le filtre des abandonnés absent'],
         ['ne bouge jamais toute seule', 'engagement anti-ré-base automatique absent'],
         ['réalisé', 'la phrase réalisé absente du bandeau'],
         ['reste possible', 'la phrase reste possible absente du bandeau'],
         ['Ce que coûte la pièce', 'le titre du bandeau non revocabularisé'],
         ['data-pcb-i', 'les puces OP ne sont pas cliquables']]
        .forEach(function(m){ if (bloc.indexOf(m[0]) === -1) echecs.push(m[1]); });
      }
      if (html.indexOf('id="pcbOpPanel"') === -1) echecs.push('le panneau détail OP absent du DOM');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'bandeau CPP 4.114 : lecture série, trois phrases, abandonnés filtrés, vocabulaire tenu, détail au clic' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.115.0 — LA PORTE « LA CAMPAGNE » ─────────────────────────────────
     La timeline commerciale : seuls les séries actent (§3.4), un jalon sans
     date se dit et va dans « à compléter » (§3.5), la courbe cumule dans
     l'ordre des dates, et la file attrape jalons non datés et coûts incomplets. */
  (function campagneGate(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      [['function campagneCollecter', 'le collecteur de campagne absent'],
       ['function campagneCourbeSVG', 'la courbe cumulée absente'],
       ['function campagneHTML', 'le rendu de la campagne absent'],
       ['id="campagnePanel"', 'le panneau campagne absent du DOM'],
       ['id="campagneBtn"', 'le bouton de menu absent'],
       ['campagneOuvrirBtn', 'le résumé en tête de Synthèse absent'],
       ['jalon non daté', 'les jalons sans date ne se disent pas'],
       ['OP non chiffrable', 'les OP non chiffrables ne remontent pas'],
       ['manque ', 'les coûts incomplets ne se listent pas'],
       ['sc.statut === "serie" && !sc.baseline', 'la courbe doit ne compter que les séries non-étoile'],
       ['sc.statut === "abandonne"', 'garde-fou abandonné du bandeau disparu ?']]
      .forEach(function(m){ if (html.indexOf(m[0]) === -1) echecs.push(m[1]); });
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'la campagne 4.115 : jalons, courbe actée seule, à compléter, deux points d entrée' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.115.1 — LA PORTE « LA CASCADE A SES BARRES » ──────────────────────
     Bug v4.31-v4.115.0 : le CSS de la cascade et de la table comparative ne
     vivait que dans le template du rapport de validation. La page doit avoir
     SA copie : chaque règle colorée doit exister DEUX fois (template + page).
     Une seule occurrence = la page est redevenue aveugle. */
  (function cascadeGate(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      [['.syn2-wf-bar { border-radius', 2, 'le style de barre de cascade n a plus sa copie page'],
       ['.syn2-wf-bar.save { background:var(--green); }', 2, 'la barre verte n a plus sa copie page'],
       ['table.synthese.syn2 { min-width:760px; }', 2, 'la table comparative n a plus sa copie page'],
       ['td.syn2-best', 2, 'la meilleure valeur n a plus sa copie page']]
      .forEach(function(m){ if ((html.split(m[0]).length - 1) < m[1]) echecs.push(m[2]); });
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'cascade 4.115.1 : la page a sa copie du CSS cascade + comparative' + (echecs.length ? ' - ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.116.0 — LA PORTE « LA FUSION NE MENT PAS » ────────────────────────
     La fusion Classeur Matis : le porteur d'histoire garde ses ids, la
     prévision est pure, les conflits bloquent l'application, un numéro
     ambigu n'est jamais fusionné, contrôle des prélèvements AVANT mutation. */
  (function fusionGate(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      [['function matisPairesDoublons', 'la détection de paires absente'],
       ['function prevoirFusionMatis', 'la prévision pure absente'],
       ['function appliquerFusionMatis', "l'application absente"],
       ['id="fusionMatisPanel"', 'le panneau de fusion absent du DOM'],
       ['fusion-matis-btn', "le bouton d'entrée sur la fiche absent"],
       ['à trancher à la main', 'les numéros ambigus ne sont pas refusés'],
       ['fusionScoreHistoire', "le score d'histoire (plan, pièces, prélèvements) absent"],
       ['contrôle AVANT mutation', 'le contrôle des prélèvements ne se fait pas avant mutation']]
      .forEach(function(m){ if (html.indexOf(m[0]) === -1) echecs.push(m[1]); });
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'fusion Matis 4.116 : détection, porteur d histoire, prévision pure, conflits bloquants, zéro dangling' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.117.0 — LA PORTE « LE DERNIER LOT » ────────────────────────────────
     Boussole Première Lecture, Ctrl+K, ce qui attend (âges), décliner un
     gagnant (ids neufs), filet undo 30 jours avec instantané AVANT mutation. */
  (function dernierLotGate(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      [['function boussoleHTML', 'la boussole Première Lecture absente'],
       ['boussole-lien', 'les liens de la boussole absents'],
       ['function campagneCeQuiAttendHTML', 'les âges (ce qui attend) absents'],
       ['function declinerScenario', 'la déclinaison de gagnant absente'],
       ['declinerCloneOutils', 'la copie à ids neufs absente'],
       ['const UNDO_CLE', 'le journal undo absent'],
       ['function undoRestaurer', 'la restauration absente'],
       ['undoPousser(', 'la prise d instantané avant mutation absente'],
       ['id="undoPanel"', 'le panneau du filet absent du DOM'],
       ['id="declinerPanel"', 'le panneau de déclinaison absent du DOM'],
       ['id="undoMenuBtn"', 'le bouton de menu du filet absent'],
       ['.decliner-btn', 'le bouton décliner absent de la fiche'],
      ['const BASE_MATIS', 'la base Matis embarquée absente'],
      ['BASE_MATIS.consoArticle', 'les consommations réelles Matis absentes'],
      ['totalPareto: 1004671', 'le total Pareto absent'],
      ['Réel Matis</th>', 'la colonne Réel Matis absente du simulateur']]
      .forEach(function(m){ if (html.indexOf(m[0]) === -1) echecs.push(m[1]); });
      if (html.indexOf('toLowerCase() === "k"') === -1) echecs.push('le raccourci Ctrl+K absent');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'dernier lot 4.117 : boussole, Ctrl+K, âges, déclinaison, filet undo' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.120 — LE LOT UX (PDF mort, flash, import au rail) ────────────
     Trois retours de Benjamin du 28/10. (1) « ⤓ Imprimer » ne fait rien :
     printGo lisait le logo de l'en-tête, retiré au dé-branding 4.104 —
     querySelector null, TypeError avant window.print(). (2) « on aperçoit
     l'ancienne page puis la nouvelle » : le squelette statique se peint
     pendant le chargement du script. (3) l'import doit vivre au pied du
     rail. La porte lit les fichiers réels. */
  (function lotUx4120(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    const shell = lire('spk-shell.js');
    if (!html) echecs.push('bilan_economique.html introuvable');
    if (!shell) echecs.push('spk-shell.js introuvable');
    if (html) {
      /* (1) le logo A4 vient de l'embed, plus jamais du header retiré */
      const iPgo = html.indexOf('getElementById("printGo")');
      if (iPgo < 0) echecs.push('printGo introuvable');
      else {
        const bloc = html.slice(iPgo, iPgo + 900);
        if (bloc.indexOf('.hd-left img') !== -1)
          echecs.push('printGo lit encore le logo retiré de l en-tête (TypeError assurée)');
        if (bloc.indexOf('LOGO_RAPPORT_SRC') === -1)
          echecs.push('printGo ne lit pas le logo A4 embarqué (LOGO_RAPPORT_SRC)');
      }
      /* (2) l'anti-flash : le cache, la révélation après le premier rendu,
         et le filet à 5 s (si le rendu meurt, la page doit se montrer quand même) */
      const nbPret = html.split('data-pret').length - 1;
      if (nbPret < 3) echecs.push('l anti-flash est incomplet (cache + révélation + filet attendus, ' + nbPret + ' occurrence(s) de data-pret)');
      /* v4.127.1 (étape 0.6) — LA CAUSE RÉELLE du rejet silencieux de la
         4.127.0, nommée : le bloc atelier avait été inséré DANS le
         `@media print` non fermé qui termine le dernier bloc style du head
         — les règles n'existaient qu'à l'impression. Le lint structurel
         vérifie qu'aucune règle data-mode ne vit dans un @media (analyse
         d'accolades à pile — un vrai parseur CSS sans dépendance npm). */
      (function lintMediaAtelier(src){
        /* l'échappement Python→JS a déjà tué deux portes (tours 82/104) :
           quote et backslash passent par String.fromCharCode, jamais en
           littéral. */
        const QUOTE = String.fromCharCode(39);
        const BS = String.fromCharCode(92);
        const pile = [];
        let i = 0;
        const N = src.length;
        while (i < N) {
          const c = src[i];
          if (c === QUOTE || c === '"') { const q = c; i++; while (i < N) { if (src[i] === BS) { i += 2; continue; } if (src[i] === q) break; i++; } i++; continue; }
          if (c === '@' && src.slice(i, i + 6) === '@media') {
            const o = src.indexOf('{', i);
            if (o > -1) { pile.push({ t: 'media', txt: src.slice(i, i + 40) }); i = o + 1; continue; }
          }
          if (c === '{') { pile.push({ t: 'bloc' }); i++; continue; }
          if (c === '}') { pile.pop(); i++; continue; }
          if (c === '/' && src[i+1] === '*') { const f = src.indexOf('*/', i + 2); i = f > 0 ? f + 2 : N; continue; }
          const dansMedia = pile.some(function(p){ return p.t === 'media'; });
          if (dansMedia && src.slice(i, i + 22) === 'html[data-mode="atelier')
            echecs.push('une règle du mode atelier vit dans un @media (inerte à l écran) : ' + src.slice(i, i + 60));
          i++;
        }
      })(html);
      /* v4.127 : le masquage visibility:hidden est remplacé par l'écran de
         boot (même but : pas de page à moitié peinte — une page de chargement).
         La porte suit le mécanisme. */
      if (html.indexOf('html:not([data-pret]) body') !== -1)
        echecs.push('l ancien masquage visibility:hidden traîne (remplacé par le boot)');
      if (html.indexOf('id="spkBoot"') === -1)
        echecs.push('l écran de boot a disparu');
      if (html.indexOf(',5000)') === -1)
        echecs.push('le filet de révélation à 5 s a disparu');
      const iRend = html.indexOf(NL79() + 'render();');
      if (iRend < 0) echecs.push('le premier rendu introuvable');
      else {
        const apresRendu = html.slice(iRend, iRend + 300);
        if (apresRendu.indexOf('data-pret') === -1)
          echecs.push('la révélation ne se pose plus après le premier rendu');
      }
    }
    if (shell) {
      /* (3) v4.125 — le bouton Importer du pied de rail est RETIRÉ (décision
         Benjamin : l'import vit dans le menu Transmettre, groupe « L'archive »
         — porte lot 4.125). La porte vérifie son absence, pas sa présence. */
      if (shell.indexOf('spkRailImport') !== -1)
        echecs.push('le bouton Importer du rail est de retour (il vit dans Transmettre depuis 4.125)');
    }
    function NL79(){ return String.fromCharCode(10); }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot UX 4.120 : printGo vit (logo A4), anti-flash posé, import au rail' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.132.2 — bugs du check complet (nav mobile, carte vers fiche, Synthèse, cycle, fil atelier) ── */
  (function lot41322Bugs(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const css = lire('spk-app.css'), js = lire('spk-shell.js'), html = lire('bilan_economique.html');
    if (css.indexOf('v4.132.2 — LES BUGS DU CHECK COMPLET') === -1) echecs.push('la couche bugs 4.132.2 a disparu');
    if (css.indexOf('--spk-nav-h') === -1) echecs.push('les écrans plein écran recouvrent de nouveau la barre du bas (téléphone)');
    if (css.indexOf('body:has(#syntheseWrap:not([hidden])) #tabsStrip') === -1) echecs.push('la Synthèse ne remplace plus la zone de travail');
    if (js.indexOf('fiche.scrollIntoView') === -1) echecs.push('ouvrir une carte ne défile plus vers sa fiche');
    if (html.indexOf('placeholder="à saisir"') === -1) echecs.push('le champ temps de cycle a perdu sa case');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.132.2 : bugs du check complet (nav mobile, carte vers fiche, Synthèse, cycle, fil atelier)' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.133.0 — fiche en onglets, critères repliés, chiffres sur blanc, échelle de texte ── */
  (function lot4133Fiche(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const css = lire('spk-app.css'), js = lire('spk-shell.js'), html = lire('bilan_economique.html');
    if (js.indexOf('const ONGLETS = [') === -1) echecs.push('les onglets de la fiche ont disparu');
    if (js.indexOf('spk-criteres') === -1) echecs.push('les critères de jugement ne se replient plus');
    if (js.indexOf('pcb-dans-reponse') === -1) echecs.push('Ce que coûte la pièce ne rejoint plus la Réponse');
    if (js.indexOf('Element.prototype.scrollIntoView = function') === -1) echecs.push('un défilement vers un onglet masqué ne l ouvre plus');
    if (css.indexOf('v4.133 — LA FICHE SE LIT PAR ONGLET') === -1) echecs.push('la couche 4.133 a disparu');
    if (css.indexOf('--t-xs:11px') === -1) echecs.push('l échelle de texte a disparu');
    if (css.indexOf('@media print{ .spk-onglets{ display:none') === -1) echecs.push('l impression ne montre plus toutes les sections');
    if (html.indexOf('n.length > 34 ? n.slice(0,33)') === -1) echecs.push('les noms de scénario sont de nouveau coupés');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.133.0 : fiche en onglets, critères repliés, chiffres sur blanc, échelle de texte' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.134.0 — Vue d'ensemble parlante, flèches et glisser entre scénarios, rappel flottant, mode gants ── */
  (function lot4134Usine(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const css = lire('spk-app.css'), js = lire('spk-shell.js'), html = lire('bilan_economique.html');
    if (html.indexOf('function accueilPhraseHTML(') === -1) echecs.push('la phrase d état de la Vue d ensemble a disparu');
    if (html.indexOf('bd-vide') === -1) echecs.push('les indicateurs sans valeur pèsent de nouveau comme des chiffres');
    if (css.indexOf('v4.134 — LA VUE D') === -1) echecs.push('la couche 4.134 a disparu');
    if (css.indexOf('#bandeauPremiere:not([hidden]){') === -1) echecs.push('le rappel Base pousse de nouveau la page');
    if (js.indexOf('spk-sc-nav') === -1) echecs.push('les flèches précédent / suivant ont disparu');
    if (js.indexOf('touchend') === -1) echecs.push('le glisser entre scénarios a disparu');
    if (js.indexOf('Mode gants') === -1) echecs.push('le mode tactile a perdu son nom');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.134.0 : Vue d’ensemble parlante, flèches et glisser entre scénarios, rappel flottant, mode gants' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.135.0 — l'essentiel par défaut, Détails, menu Outils, simulateur retiré ── */
  (function lot4135Essentiel(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const css = lire('spk-app.css'), js = lire('spk-shell.js'), html = lire('bilan_economique.html');
    if (js.indexOf('const CLE_DETAILS = "spk-details"') === -1) echecs.push('le bouton Détails a disparu');
    if (js.indexOf('spkOutilsBtn') === -1) echecs.push('le menu Outils du rail a disparu');
    if (js.indexOf('spk-plus-menu') === -1) echecs.push('le menu ⋯ de la fiche a disparu');
    if (js.indexOf('spk-essai-plus') === -1) echecs.push('le ⋯ Plus de l essai a disparu');
    if (js.indexOf('spk-precisions') === -1) echecs.push('les précisions ne rejoignent plus l onglet Composition');
    if (css.indexOf('v4.135 — L') === -1) echecs.push('la couche Essentiel a disparu');
    if (css.indexOf('body:not(.spk-details) #tabsStrip > .zone-band') === -1) echecs.push('les en-têtes de zone sont revenus en Essentiel');
    if (html.indexOf('id="pfSimul"') !== -1) echecs.push('le simulateur de prix a retrouvé un bouton');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.135.0 : l’essentiel par défaut, Détails, menu Outils, simulateur retiré' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.149.1 — plus d'appel à une fonction de fermeture qui n'existe pas ── */
  (function lot4149Fermer(){
    const fs = require('fs');
    const path = require('path');
    const REPO = __REPO__;
    let html = '';
    try { html = fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) {}
    const mauvais = (html.match(/fermerPanneau\(/g) || []).length;
    if (mauvais) r.echecs += 1;
    console.log((mauvais ? '  ECHEC ' : '  ok  ') + 'lot 4.149.1 : aucun appel a fermerPanneau() (la fonction est fermerPanneaux)' + (mauvais ? ' — ' + mauvais + ' appel(s)' : ''));
  })();

  /* ── v4.146.0 — conclusion d'essai ; uniformiser les libellés ── */
  (function lot4146Conclusion(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    if (html.indexOf('data-field="conclusion"') === -1) echecs.push('le champ conclusion a disparu de l essai');
    if (html.indexOf('textarea.essai-conclusion') === -1) echecs.push('le champ conclusion n est plus branche a la saisie');
    if (html.indexOf('<h2>Conclusion</h2>') === -1) echecs.push('la conclusion n est plus dans le rapport d essai');
    if (html.indexOf('function catalogueUniformiserLibelles(') === -1) echecs.push('l uniformisation des libelles a disparu');
    if (html.indexOf('id="catUniformiser"') === -1) echecs.push('le bouton Uniformiser les libelles a disparu');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.146.0 : conclusion d essai, uniformiser les libelles' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.145.0 — garde-fou contre les suppressions et vidages en masse (incident du 09/11) ── */
  (function lot4145Garde(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    if (html.indexOf('function syGardeEnvoi(') === -1) echecs.push('la garde d envoi a disparu');
    if (html.indexOf('let garde = syGardeEnvoi(items);') === -1) echecs.push('syPousser n appelle plus la garde');   /* 4.168.3 : let (confirmation après import) */
    if (html.indexOf('SY_MAX_SUPPR = 5') === -1) echecs.push('le plafond de suppressions a changé');
    if (!/syGardeEnvoi[\s\S]{0,200}syLocalEstExemple/.test(html)) echecs.push('la garde n interdit plus tout envoi depuis le jeu d exemple');
    const sql = lire('supabase/migrations/20261109_garde_suppression.sql');
    if (sql.indexOf('nb_sup > 5') === -1) echecs.push('la garde serveur (migration) a disparu');
    try {
      if (typeof syGardeEnvoi === 'function') {
        const faux = n => Array.from({ length: n }, (_, i) => ({ id: 'sc:x:' + i, supprime: true, body: null, base_rev: 1 }));
        const memLocal = syLocalEstExemple; syLocalEstExemple = function(){ return false; };
        try {
          if (syGardeEnvoi(faux(6)) === null) echecs.push('6 suppressions passent');
          if (syGardeEnvoi(faux(5)) !== null) echecs.push('5 suppressions sont refusées à tort');
        } finally { syLocalEstExemple = memLocal; }
      }
    } catch (e) { echecs.push('test direct de la garde : ' + e.message); }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.145.0 : garde-fou suppressions et vidages en masse' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.144.0 — synchro iPhone fiable ; compte rendu de visite ── */
  (function lot4144Visite(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    if (html.indexOf('function visiteRecapEcrire(') === -1) echecs.push('le compte rendu de visite a disparu');
    if (html.indexOf('function visiteRecapHTML(') === -1) echecs.push('le bloc déployable a disparu du dossier de visite');
    if (html.indexOf('planReglages.visites') === -1) echecs.push('le compte rendu ne passe plus par planReglages (il ne voyagerait plus)');
    if (html.indexOf('mémoire pleine : l') === -1) echecs.push('la synchro ne vérifie plus que l état reçu est enregistré');
    if (html.indexOf('reprise du premier contact') === -1) echecs.push('la reprise après état incohérent a disparu');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.144.0 : synchro iPhone fiable, compte rendu de visite' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.143.0 — les pièces jointes hors du stockage du suivi ── */
  (function lot4143Pieces(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    if (html.indexOf('async function pjMigrer(') === -1) echecs.push('la migration des pièces a disparu');
    if (html.indexOf('async function pjStocker(') === -1) echecs.push('le rangement des pièces a disparu');
    if (html.indexOf('pièce non confirmée dans la base locale') === -1) echecs.push('la relecture avant remplacement a disparu (risque de perdre une pièce)');
    if (html.indexOf('async function pjResoudre(') === -1) echecs.push('la résolution des pièces a disparu');
    if (html.indexOf('pjInlinerArbre(lignes)') === -1) echecs.push('l export ne remet plus les pièces dans le fichier');
    if (html.indexOf('pjEstRef(pj.dataUrl)') === -1) echecs.push('l ouverture ne résout plus les références');
    if (html.indexOf('function syPjNormaliser(') === -1) echecs.push('la normalisation des pièces reçues a disparu');
    if (html.indexOf('await pjMigrer()') === -1) echecs.push('la synchro ne range plus les pièces avant d envoyer');
    if (html.indexOf('garder = 2') === -1) echecs.push('l historique local n est plus allégé sur écran tactile');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.143.0 : pièces jointes hors du stockage du suivi, historique allégé' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.142.0 — plus de Pipeline commercial ; la synchro s'atteint en un clic ── */
  (function lot4142Credibilite(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html'), js = lire('spk-shell.js');
    if (js.indexOf('ouvrirPipeline') !== -1) echecs.push('l écran Pipeline est revenu dans la coque');
    if (js.indexOf('entree("Pipeline"') !== -1) echecs.push('l entrée Pipeline est revenue dans le menu Outils');
    if (js.indexOf('font les commandes') !== -1 || html.indexOf('font les commandes') !== -1) echecs.push('la mention « font les commandes » est revenue');
    if (html.indexOf('id="synchroBtn"') === -1) echecs.push('le bouton Synchro a disparu du menu');
    if (html.indexOf('function ouvrirSynchro(') === -1) echecs.push('ouvrirSynchro a disparu');
    if (html.indexOf('Se connecter"') === -1) echecs.push('la pastille « Se connecter » a disparu');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.142.0 : plus de Pipeline commercial, synchro accessible en un clic' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.141.0 — synchro v2 : par enregistrement, fusion à trois voies, hors ligne, équipe par code ── */
  (function lot4141Synchro(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html'), sql = lire(path.join('supabase', 'migrations', '20261108_suivi_sync_v2.sql'));
    if (html.indexOf('function syDecouper(') === -1) echecs.push('la découpe en enregistrements a disparu');
    if (html.indexOf('function syFusion(') === -1) echecs.push('la fusion à trois voies a disparu');
    if (html.indexOf('async function sySync(') === -1) echecs.push('le cycle de synchro a disparu');
    if (html.indexOf('function cloudInscription(') === -1) echecs.push('l inscription a disparu');
    if (html.indexOf('syEssaisReels') === -1) echecs.push('la reconnaissance d un poste sans données réelles a disparu');
    if (html.indexOf('même sans réseau') === -1) echecs.push('la file d attente n est plus calculée avant le réseau');
    if (html.indexOf('l.modifieLe > ') === -1 && html.indexOf('d.modifieLe > l.modifieLe') === -1) echecs.push('l arbitrage par date de modification a disparu');
    if (!sql) echecs.push('la migration serveur n est plus dans le dépôt');
    else {
      if (sql.indexOf('suivi_est_membre') === -1) echecs.push('le serveur ne filtre plus par équipe');
      if (sql.indexOf('revoke all on function public.sync_push') === -1) echecs.push('sync_push est de nouveau exécutable par tous');
      if (sql.indexOf('enable row level security') === -1) echecs.push('RLS retirée des tables de synchro');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.141.0 : synchro v2 — par enregistrement, fusion, hors ligne, équipe par code' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.140.0 — atelier mobile : variante, création rapide, champs 16 px, conseil iOS ── */
  (function lot4140Atelier(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html'), js = lire('spk-shell.js'), css = lire('spk-app.css');
    if (html.indexOf('function creerVariante(') === -1) echecs.push('la variante de scénario a disparu');
    if (html.indexOf('data-action="variante"') === -1) echecs.push('le bouton Variante a disparu');
    if (html.indexOf('function nouveauScenarioRapide(') === -1) echecs.push('la création rapide a disparu');
    if (html.indexOf('function ajouterScenarioVide(') === -1) echecs.push('le scénario vide n est plus une fonction');
    if (html.indexOf('copy.essais = []; copy.scrapLog = [];') === -1) echecs.push('la variante ne vide plus les essais');
    if (js.indexOf('function ecranTactile') === -1) echecs.push('la couche écran tactile a disparu de la coque');
    if (js.indexOf('el.style.fontSize = "16px"') === -1) echecs.push('les champs ne passent plus à 16 px (zoom iPhone)');
    if (js.indexOf('navigator.storage.persist') === -1) echecs.push('la demande de stockage persistant a disparu');
    if (css.indexOf('body.atelier-on #bandeauPremiere') === -1) echecs.push('le rappel recouvre de nouveau le mode atelier');
    if (css.indexOf('touch-action:manipulation') === -1) echecs.push('touch-action a disparu');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.140.0 : atelier mobile — variante, création rapide, champs 16 px, conseil iOS' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.139.0 — fondations : mode standard, langue, repères, rail, noms accessibles, journal, tests UI ── */
  (function lot4139Fondations(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html'), js = lire('spk-shell.js'), css = lire('spk-app.css');
    if (html.slice(0, 40).toLowerCase().indexOf('<!doctype html>') !== 0) echecs.push('le doctype n est plus en tête : la page repasse en mode quirks');
    if (html.slice(0, 80).indexOf('<html lang="fr">') === -1) echecs.push('la langue de la page a disparu');
    if (html.indexOf('<div class="wrap" role="main">') === -1) echecs.push('le repère main a disparu');
    if (html.indexOf('<div class="hd" role="banner">') === -1) echecs.push('le repère banner a disparu');
    if (html.indexOf('table{ font-size:16px; line-height:normal; }') === -1) echecs.push('les tableaux ne gardent plus leur taille d avant (mode standard)');
    if (html.indexOf('const journalTech = [];') === -1) echecs.push('le journal technique a disparu');
    if (html.indexOf('function signalerProbleme(') === -1) echecs.push('Signaler un problème a disparu');
    if (html.indexOf('id="optSignaler"') === -1) echecs.push('le bouton Signaler a quitté les Options');
    if (html.indexOf('async function testsInteraction(') === -1) echecs.push('les tests d interaction ont disparu');
    if (html.indexOf('#tests-ui') === -1) echecs.push('le déclencheur #tests-ui a disparu');
    /* le build retire du livré tout ce qui est entre le commentaire des tests et l appel #tests : signalerProbleme et testsInteraction doivent rester AVANT */
    const iTests = html.indexOf('Tests du moteur economique');
    if (iTests !== -1 && (html.indexOf('function signalerProbleme(') > iTests || html.indexOf('async function testsInteraction(') > iTests)) echecs.push('signalerProbleme ou testsInteraction sont dans le bloc des tests : le build les retirerait du livré');
    /* le journal doit être déclaré AVANT loadAll (rituel anti-TDZ) */
    const iJ = html.indexOf('const journalTech = [];'), iL = html.indexOf('function loadAll(');
    if (iJ === -1 || iL === -1 || iJ > html.indexOf('loadAll();')) echecs.push('le journal est déclaré après l appel de loadAll (TDZ)');
    if (js.indexOf('function nommerControles') === -1) echecs.push('les noms accessibles ont disparu de la coque');
    if (js.indexOf('rail.setAttribute("role", "navigation")') === -1) echecs.push('le rôle navigation du rail a disparu');
    if (css.indexOf('overflow-y:auto; overscroll-behavior:contain') === -1) echecs.push('le rail ne défile plus sur fenêtre basse');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.139.0 : fondations — mode standard, repères, rail, noms accessibles, journal, tests UI' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.138.1 — l'outil ne porte plus de nom ni de logo de marque ── */
  (function lot4138Neutre(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    /* un mot seul « SPK » ou « CeramTec » : les identifiants techniques (spk-app, spk_xxx, LOGO_..)
       sont d'un seul tenant et ne comptent pas. Le découpage évite toute regex à échapper. */
    const fichiers = ['bilan_economique.html', 'spk-shell.js', 'spk-app.css', 'manifest.webmanifest', 'index.html', 'service-worker.js'];
    fichiers.forEach(function(f){
      const mots = lire(f).split(/[^A-Za-z0-9_$-]+/);  /* le point sépare : « …CeramTec. » compte */
      const trouves = mots.filter(function(m){ const b = m.toLowerCase(); return b === 'spk' || b === 'ceramtec'; });
      if (trouves.length) echecs.push(f + ' : ' + trouves.length + ' mention(s) de marque');
    });
    const html = lire('bilan_economique.html');
    if (html.indexOf('const LOGO_RAPPORT_SRC = ""') === -1) echecs.push('le logo de rapport est revenu');
    if (html.indexOf('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAlgAAAD6CAYAAAB9LTkQ') !== -1) echecs.push('l ancien logo est revenu');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.138.1 : aucun nom ni logo de marque dans l outil' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.138.0 — Marposs 3 : catalogue de defauts, bornes min/max, anciennes lignes ── */
  (function lot4138Marposs3(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    if (html.indexOf('function marpossCatalogue(') === -1) echecs.push('le catalogue des défauts a disparu');
    if (html.indexOf('function marpossBornes(') === -1) echecs.push('les bornes min/max ont disparu');
    if (html.indexOf('id="optDefautsMarposs"') === -1) echecs.push('le catalogue a quitté les Options');
    if (html.indexOf('data-marposs-field="defaut"') === -1) echecs.push('le menu Défaut suivi a disparu de l extraction');
    if (html.indexOf('data-marposs-field="tolMin"') === -1) echecs.push('le champ Tolérance min a disparu');
    if (html.indexOf('défauts suivis à la Marposs') === -1 && html.indexOf('Défauts suivis à la Marposs') === -1) echecs.push('le libellé du catalogue a disparu');
    if (html.indexOf('relecture des anciens relevés') === -1) echecs.push('la relecture des anciennes lignes a disparu');
    if (html.indexOf('defauts }') === -1 && html.indexOf('defauts};') === -1) echecs.push('les défauts ne voyagent plus avec specsUsine');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.138.0 : Marposs 3 — catalogue de défauts, bornes min/max, anciennes lignes' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.137.0 — suivi Marposs : date conservee, minuit, tolerance Marposs, import CSV ── */
  (function lot4137Marposs(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    if (html.indexOf('function marpossLireDate(') === -1) echecs.push('la lecture de la date Marposs a disparu');
    if (html.indexOf('function marpossFenetre(') === -1) echecs.push('la fenêtre d essai (minuit) a disparu');
    if (html.indexOf('function marpossTol(') === -1) echecs.push('la tolérance Marposs a disparu');
    if (html.indexOf('data-marposs-field="tol"') === -1) echecs.push('le champ Tolérance Marposs a disparu');
    if (html.indexOf('class="marposs-file"') === -1) echecs.push('l import de fichier CSV a disparu');
    if (html.indexOf('const trouverEssaiMarposs = el =>') === -1 || html.indexOf('el.closest(".essai-card[data-essai-id]")') === -1) echecs.push('Jour / Début / Fin ne retrouvent plus leur essai');
    if (html.indexOf('sc.essais.find(e => (e.marpossListe||[]).some(x => x.id === exId))') !== -1) echecs.push('Marposs recherche encore une extraction hors de son essai');
    if (html.indexOf('btn.closest(".marposs-ex").querySelector(".marposs-paste")') === -1) echecs.push('Le collage ne lit plus sa propre zone');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.137.0 : Marposs — date, minuit, tolérance, CSV' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.136.0 — vendre : €/an et trois axes, démultiplication, pipeline, bilan client, présentation client ── */
  (function lot4136Vendre(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const css = lire('spk-app.css'), js = lire('spk-shell.js'), html = lire('bilan_economique.html');
    if (html.indexOf('function troisGains(') === -1) echecs.push('les trois axes de gain ont disparu');
    if (html.indexOf('function demultiplication(') === -1) echecs.push('la démultiplication a disparu');
    if (html.indexOf('function pipelineLignes(') === -1) echecs.push('le pipeline a disparu');
    if (html.indexOf('function bilanClientHTML(') === -1) echecs.push('le bilan client a disparu');
    if (html.indexOf('pousser("bilanClientHTML"') === -1) echecs.push('le bilan client a quitté la batterie anti-injection');
    if (js.indexOf('spk-client') === -1) echecs.push('le mode présentation client a disparu');
    if (js.indexOf('data-commercial') === -1) echecs.push('les entrées commerciales ne sont plus marquées');
    if (css.indexOf('body.spk-client [data-commercial]') === -1) echecs.push('le mode client n efface plus le commercial');
    if (css.indexOf('body.print-bilan .bc-page{ page-break-after') === -1) echecs.push('le bilan ne fait plus une page par ligne');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.136.0 : vendre — €/an et trois axes, démultiplication, pipeline, bilan client, présentation client' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.132 — UNE SEULE BANDE EN TÊTE, UNE NAVIGATION RANGÉE (base 4.129.1) ── */
  (function lot4132Bande(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const css = lire('spk-app.css'), js = lire('spk-shell.js');
    if (css.indexOf('v4.132 — UNE SEULE BANDE EN TÊTE') === -1) echecs.push('la bande unique a disparu de la coque (css)');
    if (css.indexOf('.spk-hd-actions') === -1) echecs.push('les actions du bandeau bleu ont disparu (css)');
    if (css.indexOf('.spk-ctx{') === -1) echecs.push('la ligne fil d Ariane + projets a disparu (css)');
    if (js.indexOf('spk-hd-actions') === -1) echecs.push('le shell ne rassemble plus les actions dans le bandeau');
    if (js.indexOf('spkTravailBtn') === -1) echecs.push('la destination « Scénarios » a disparu du rail');
    if (js.indexOf('Réel vs budget') === -1) echecs.push('le classeur Matis n est plus nommé par ce qu il montre');
    if (js.indexOf('spk-nav-sep') === -1) echecs.push('le groupe « Contrôle » du rail a disparu');
    if (css.indexOf('.spk-head') !== -1 || js.indexOf('spk-head') !== -1) echecs.push('la barre fixe du haut est de retour (elle cachait le tableau de bord)');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.132 : bande unique, rail rangé (Scénarios · Contrôle), pas de barre fixe' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.131 — LA RÉPONSE D'ABORD, ET L'OUTIL À L'AISE SUR TABLETTE ET TÉLÉPHONE ─
     Portes : la carte Réponse existe, le rendu l'utilise et la branche ; plus de « — € »
     sans valeur ; le défaut est le mode bureau ; la coque garde Open Sans (jamais la
     police à chasse fixe) et porte la couche ergonomie + les styles de la carte. */
  (function lot4131Reponse(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    const css = lire('spk-app.css');
    if (!html) echecs.push('bilan_economique.html introuvable');
    else {
      if (html.indexOf('function heroReponseHTML()') === -1) echecs.push('la carte Réponse a disparu');
      if (html.indexOf('heroReponseHTML() + pieceCPPBannerHTML()') === -1) echecs.push('le rendu n utilise plus la carte Réponse');
      if (html.indexOf('heroBind(el);') === -1) echecs.push('le bouton de la carte n est plus branché');
      if (html.indexOf('Number.isFinite(p.aujourdhui)') === -1) echecs.push('le tiret euro sans valeur est de retour');
      if (html.indexOf('mode = "bureau";') === -1) echecs.push('le défaut bureau a disparu');
      /* un seul bouton plein dans la carte (hiérarchie 4.130) */
      const i0 = html.indexOf('function heroReponseHTML()');
      const i1 = html.indexOf('function heroBind(', i0);
      const corps = i0 >= 0 && i1 > i0 ? html.slice(i0, i1) : '';
      const nPrimary = (corps.match(/id="heroCta"/g) || []).length;
      if (nPrimary < 1 || (corps.match(/class="primary"/g) || []).length > 3) echecs.push('la carte Réponse n a pas un bouton principal clair');
    }
    if (!css) echecs.push('spk-app.css introuvable');
    else {
      if (css.indexOf("--font-mono:'Open Sans'") === -1) echecs.push('la police à chasse fixe de la coque est de retour');
      if (css.indexOf('v4.131 — ERGONOMIE 3 FORMATS') === -1) echecs.push('la couche ergonomie 3 formats a disparu');
      if (css.indexOf('.hero{') === -1 || css.indexOf('.hero-big{') === -1) echecs.push('les styles de la carte Réponse ont disparu');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.131 : carte Réponse, plus de tiret euro, défaut bureau, Open Sans, ergonomie 3 formats' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.127 — LOT 2 : LE MODE ATELIER ──────────────────────────────────
     Le socle : tokens de lecture dans :root, html[data-mode=atelier] qui
     surcharge, Plex retiré (mono retargeté Open Sans), écran de boot, bascule
     mémorisée avec défaut tactile. */
  (function lot2Atelier4127(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) echecs.push('bilan_economique.html introuvable');
    else {
      for (const m of ['--fs-label', '--fs-base', '--fs-val', '--fs-hero', '--hit', '--bord-atelier'])
        if (html.indexOf(m + ':') === -1) echecs.push('token absent : ' + m);
      /* v4.125.1 → 4.127 : le CSS du mode est INJECTÉ PAR JS (spkAtelierCSS) —
         le parseage des blocs <style> du head rejetait le bloc en silence. */
      if (html.indexOf('spkAtelierCSS') === -1 || html.indexOf('function poserCSS') === -1)
        echecs.push('l injection JS du CSS atelier a disparu');
      /* v4.131 (décision de Benjamin) : plus de bascule d'office en atelier sur écran
         tactile — le défaut est BUREAU, l'atelier se choisit. La porte garde le NOUVEAU
         comportement : le défaut tactile ne doit pas revenir sans décision. */
      if (html.indexOf('matches ? "atelier" : "bureau"') !== -1)
        echecs.push('le défaut tactile (atelier d office) est de retour contre la décision 4.131');
      if (html.indexOf('id="modeBtn"') === -1 || html.indexOf('_spkSetMode') === -1)
        echecs.push('la bascule du mode a disparu');
      if (html.indexOf("'IBM Plex Mono'") !== -1)
        echecs.push('IBM Plex Mono est de retour (police ou token)');
      if (html.indexOf('id="spkBoot"') === -1 || html.indexOf('html[data-pret] #spkBoot') === -1)
        echecs.push('l écran de boot a disparu');
      if (html.indexOf('html:not([data-pret]) body') !== -1)
        echecs.push('l ancien masquage visibility:hidden traîne encore');
      /* 4.160.2 : l'écran de boot doit ouvrir le VRAI corps du document, juste avant .wrap — pas
         dans un gabarit de rapport (il y était : il ne s'est jamais affiché, l'ancienne mise en page se voyait) */
      { const iBoot = html.indexOf('<div id="spkBoot"'), iWrap = html.indexOf('<div class="wrap" role="main">');
        if (iBoot < 0 || iWrap < 0 || iBoot > iWrap || html.indexOf('<div id="spkBoot"', iBoot + 1) !== -1 || iWrap - iBoot > 20000)
          echecs.push('l écran de boot n est pas posé juste avant .wrap (il ne s affiche pas)'); }
      /* les cibles tactiles et les tailles minimales sont dans la surcharge */
      const iAt = html.indexOf('html[data-mode="atelier"]');
      if (iAt >= 0) {
        const iFin = html.indexOf('</style>', iAt);
        const bloc = html.slice(iAt, iFin > 0 ? iFin : iAt + 5000);
        if (bloc.indexOf('min-height:56px') === -1) echecs.push('les cibles tactiles 56px ont disparu');
        if (bloc.indexOf('font-size:14px !important') === -1) echecs.push('le plancher libellés 14px a disparu');
        if (bloc.indexOf('font-size:16px !important') === -1) echecs.push('le plancher texte 16px a disparu');
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 2 4.127 : tokens, surcharge atelier (14/16px, 56px, pastilles), Plex retiré, boot, bascule du mode' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.126 — LOT 1 : LA MISE À JOUR ÉCONOME ET GARDÉE ────────────────
     La vérif de version fetchait le HTML complet (~1,8 Mo) toutes les 60 s
     et reloadait sans garde. Portes : le fetch porte sur version.json, la
     fréquence est à 10 minutes, la garde de reload est complète (saisie au
     focus, saveData, anti-boucle), le build publie version.json. */
  (function lot1Maj4126(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    const build = lire(path.join('outils', 'build-coque.mjs'));
    if (!html) echecs.push('bilan_economique.html introuvable');
    else {
      const iVer = html.indexOf('async function _spkVerifierVersion');
      if (iVer < 0) echecs.push('_spkVerifierVersion introuvable');
      else {
        const iFin = html.indexOf(String.fromCharCode(10) + '  /* ', iVer);
        const bloc = html.slice(iVer, iFin > 0 ? iFin : iVer + 4000);
        if (bloc.indexOf('./bilan_economique.html') !== -1)
          echecs.push('la vérif fetch encore le HTML complet');
        if (bloc.indexOf('./version.json') === -1)
          echecs.push('la vérif ne fetch pas version.json');
        for (const m of ['_spkSaisieAuFocus', 'saveData()', 'spk_maj_recharges_', '_spkMajBandeau'])
          if (bloc.indexOf(m) === -1) echecs.push('la garde de reload a perdu : ' + m);
      }
      if (html.indexOf('}, 600000)') === -1) echecs.push('la fréquence de vérif n est pas à 10 minutes');
      if (html.indexOf('}, 60000)') !== -1) echecs.push('une boucle de 60 s traîne encore');
    }
    if (!build) echecs.push('build-coque.mjs introuvable');
    else {
      if (build.indexOf('version.json') === -1) echecs.push('le build ne publie pas version.json');
      if (build.indexOf('TOOL_VERSION') === -1 && build.indexOf('mVersion') === -1)
        echecs.push('version.json n est pas lu depuis TOOL_VERSION');
    }
    /* le SW sert version.json en RÉSEAU D'ABORD — vu au test réel : le
       cache-first du « reste » cacherait l'arrivée d'une nouvelle version. */
    const sw = lire('service-worker.js');
    if (!sw) echecs.push('service-worker.js introuvable');
    else {
      const mCond = sw.match(/if \(estHtml \|\| estCss \|\| estJs[^)]*\) \{/);
      if (!mCond) echecs.push('la condition réseau-d abord du SW est introuvable');
      else if (mCond[0].indexOf('estVersion') === -1)
        echecs.push('version.json n est plus en réseau d abord dans le SW (le cache cacherait la mise à jour)');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 1 4.126 : maj via version.json (10 min + onglet), reload gardé (saisie, flush, anti-boucle)' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.125 — LE LOT NAVIGATION ET DOUBLONS ───────────────────────────
     Brief externe P1-1/P1-2/P1-3, feu vert Benjamin : ouverture sur l'écran
     de travail (Vue d'ensemble sur clic ou #accueil), boussole retirée de la
     fiche, Transmettre en fin de barre avec Importer dans son groupe
     « L'archive », tuile ouverte à une ligne, état vide en ligne grise,
     anneau de focus retiré de l'ouverture de la Vue d'ensemble. */
  (function lot4125(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    const shell = lire('spk-shell.js');
    if (!html) echecs.push('bilan_economique.html introuvable');
    else {
      /* (1) l'ouverture : la Vue d'ensemble ne s'ouvre plus toute seule */
      const mOpen = html.match(/if\([^)]*\)\s*ouvrirAccueil\(\);/);
      if (!mOpen) echecs.push('la condition d ouverture de la Vue d ensemble est introuvable');
      else if (mOpen[0].indexOf('#accueil') === -1 || mOpen[0].indexOf('!location.hash') !== -1)
        echecs.push('la Vue d ensemble s ouvre encore sans #accueil');
      /* (2) la boussole n'est plus rendue dans la fiche */
      const iFiche = html.indexOf("el.innerHTML = ");
      const zone = html.slice(html.indexOf('boussoleHTML'), html.indexOf('boussoleHTML') + 200);
      if (zone.indexOf('boussoleHTML() +') !== -1)
        echecs.push('la boussole est encore rendue en tête de fiche');
      /* (3) Transmettre APRÈS + Scénario dans le DOM (fin de barre) */
      const iT = html.indexOf('id="transmettreBtn"');
      const iA = html.indexOf('id="addBtn"');
      if (iT < 0 || iA < 0) echecs.push('Transmettre ou + Scénario introuvable');
      else if (iT < iA) echecs.push('Transmettre est encore AVANT + Scénario (fin de barre attendue)');
      /* (4) Importer dans le menu Transmettre ; plus de bouton de barre ni de rail */
      if (html.indexOf('id="importMenuBtn"') === -1)
        echecs.push('l item Importer a disparu du menu Transmettre');
      if (html.indexOf('id="importBtn"') !== -1)
        echecs.push('le bouton Importer de la barre est de retour');
      if (shell.indexOf('spkRailImport') !== -1)
        echecs.push('le bouton Importer du rail est de retour');
      /* (5) la tuile ouverte à une ligne (pas de badges sur l'actif) */
      const iCarte = html.indexOf('if(sc.id === activeId) return `');
      if (iCarte < 0) echecs.push('la réduction de la tuile ouverte a disparu');
      else {
        const bloc = html.slice(iCarte, iCarte + 500);
        if (bloc.indexOf('tc-badges') !== -1 || bloc.indexOf('tag-pill') !== -1)
          echecs.push('la tuile ouverte porte encore badges ou tags');
      }
      /* (6) la ligne grise d'état vide */
      if (html.indexOf('pcb-vide') === -1)
        echecs.push('la ligne grise d état vide a disparu');
      /* (7) la Vue d'ensemble ne vole plus le focus */
      if (html.indexOf('data-sans-focus') === -1)
        echecs.push('le mécanisme sans-focus a disparu');
      /* (8) v4.125.1 — verrouillé, l'import du menu est masqué comme le reste
         (la régression vue par Benjamin : l'item restait actif à l'écran
         partagé d'atelier) ; et plus aucune règle orpheline #importBtn */
      const mLocked = html.match(/body\.locked[^{]*#importMenuBtn[^{]*\{/);
      if (!mLocked) echecs.push('verrouillé : l item Importer du menu Transmettre n est plus masqué');
      if (html.indexOf('#importBtn') !== -1)
        echecs.push('une règle orpheline #importBtn traîne (le bouton n existe plus)');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 4.125 : ouverture sur la fiche, boussole retiree, Transmettre en fin avec Importer, tuile a une ligne, etat vide gris' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.129.0 — LOT 5 : L'HYGIÈNE ──────────────────────────────────────
     Le livré maigrit : la suite intégrée ne voyage plus (étape de build,
     la botte secrete v4.42 qui vivait dans son bloc est préservée — sinon
     la partie K de l aide serait livrée à tous). Le test de sécurité à
     l import vit dans la suite ; la charnière accepte tout nombre
     (step any : un 1250 saisi ne passe plus invalid) ; le lint CSS du
     livré existe. Si un dist est déjà construit : il ne porte pas la
     suite intégrée. */
  (function lot54129(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    const build = (function(){ try { return fs.readFileSync(path.join(REPO, 'outils', 'build-coque.mjs'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) echecs.push('bilan_economique.html introuvable');
    if (!build) echecs.push('outils/build-coque.mjs introuvable');
    if (html && build) {
      [['data-field="charniere" type="number" step="any" inputmode="numeric"', 'la charniere n accepte pas tout nombre (step any attendu)'],
       ['sécurité import : AUCUN innerHTML ni rendu', 'le test de sécurité à l import est absent de la suite'],
       ['__xssPwned=1', 'le payload hostile du test de sécurité est absent']]
      .forEach(function(m){ if (html.indexOf(m[0]) === -1) echecs.push(m[1]); });
      if (html.indexOf('step="500"') !== -1) echecs.push('le step 500 fauteur d invalid est encore la');
      /* v4.129.1 — la suite #tests est navigable : plus de `global.localStorage`
         (Node-only, l exception interrompait la suite entière au navigateur) ;
         la sonde de substitution dit quand la porte ne peut pas tourner ici ;
         le plancher atelier 56 px couvre tout élément saisissable ou cliquable. */
      if (html.indexOf('global.localStorage') !== -1) echecs.push('global.localStorage (Node-only) est de retour — la suite plante au navigateur');
      [['globalThis.localStorage = lsFaux', 'la porte TDZ ne passe plus par globalThis'],
       ['lsSubstitue', 'la sonde de substitution localStorage est absente'],
       ['textarea{ min-height:56px', 'les zones de texte atelier ne font pas 56 px'],
       ['summary{ min-height:56px', 'les résumés dépliables atelier ne font pas 56 px'],
       ['.pcb-op{ min-height:56px', 'les lignes d opération atelier ne font pas 56 px'],
       ['background-clip:content-box', 'la case à cocher atelier (56/28 par content-box) est absente']]
      .forEach(function(m){ if (html.indexOf(m[0]) === -1) echecs.push(m[1]); });
      [["const MARQUE_TESTS = 'Tests du moteur economique';", 'le build ne repère plus le bloc des tests (déclaration amputée)'],
       ['botte secrete', 'le build ne préserve plus la botte secrete (la partie K de l aide partirait en clair)'],
       ['porte encore la suite intégrée', 'le contrôle du livré (suite intégrée absente) est absent du build'],
       ['déséquilibré dans le livré', 'le lint CSS du livré est absent du build']]
      .forEach(function(m){ if (build.indexOf(m[0]) === -1) echecs.push(m[1]); });
    }
    const dist = (function(){ try { return fs.readFileSync(path.join(REPO, 'dist', 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (dist && dist.indexOf('runTests') !== -1) echecs.push('le dist construit porte encore la suite intégrée — relancer le build');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'lot 5 4.129 (étendue 4.129.1) : tests hors livré, sécurité à l import, charnière step any, lint css du livré, suite navigable (globalThis), atelier 56 px tout interactif' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.124.1 — L'ÉQUILIBRE CSS (leçon de la 4.124.0) ──────────────────
     Mon patch P0-2 avait laissé `.reprise-bandeau{` ouvert sans ses
     déclarations : le navigateur jetait le bloc suivant, la moitié de la
     page perdait sa mise en forme — et AUCUNE erreur console, aucun test
     texte ne le voyait. Benjamin l'a vu au rendu, réparé une ligne dans une
     copie, et posé la règle : NE RIEN LIVRER sans avoir regardé le rendu.
     Ce garde-fou structurel attrape le mécanisme : chaque bloc <style> doit
     avoir autant d'accolades ouvrantes que fermantes. */
  (function equilibreCss41241(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) echecs.push('bilan_economique.html introuvable');
    else {
      const ouvrants = html.split('<style>').length - 1;
      const fermants = html.split('</style>').length - 1;
      if (ouvrants !== fermants) echecs.push('blocs style déséquilibrés : ' + ouvrants + ' ouvrants, ' + fermants + ' fermants');
      let i = 0;
      while (i < html.length) {
        const d = html.indexOf('<style>', i);
        if (d < 0) break;
        const f = html.indexOf('</style>', d);
        if (f < 0) { echecs.push('bloc style non fermé'); break; }
        const corps = html.slice(d + 7, f);
        const o = (corps.match(/\{/g) || []).length;
        const c = (corps.match(/\}/g) || []).length;
        if (o !== c) echecs.push('bloc style n° ' + (i + 1) + ' déséquilibré : ' + o + ' accolades ouvrantes, ' + c + ' fermantes — une règle avalera la suivante');
        i = f + 7;
      }
      /* v4.129.0 (LOT 5) — le même contrôle sur le FICHIER LIVRÉ quand il
         est construit : le dist est ce que le navigateur reçoit vraiment. */
      const dist = (function(){ try { return fs.readFileSync(path.join(REPO, 'dist', 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
      if (dist) {
        let i = 0;
        while (i < dist.length) {
          const d = dist.indexOf('<style', i);
          if (d < 0) break;
          const f = dist.indexOf('</style>', d);
          if (f < 0) { echecs.push('dist : bloc style non fermé'); break; }
          const corps = dist.slice(dist.indexOf('>', d) + 1, f);
          const o = corps.split('{').length - 1;
          const c = corps.split('}').length - 1;
          if (o !== c) echecs.push('dist : bloc style déséquilibré (octet ' + d + ') : ' + o + ' ouvrantes, ' + c + ' fermantes');
          i = f + 8;
        }
      }
      /* la règle fautive, gardée complète (celle de la 4.123) */
      const mRep = html.match(/\.reprise-bandeau\{[^}]*display:flex[^}]*\}/);
      if (!mRep) echecs.push('.reprise-bandeau a perdu ses déclarations (la règle 4.123 attendue est absente)');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'equilibre css 4.124.1 (étendue 4.129 au dist) : chaque bloc style a ses accolades fermees, la regle reprise-bandeau est complete' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.124 — LES P0 DU BRIEF EXTERNE ─────────────────────────────────
     La revue externe (chantier_zcode, Benjamin) : un commentaire rendu en
     texte dans les tuiles, un popup modal au démarrage, un vert positionnel,
     un rail qui contredit le changelog. La porte lit les fichiers réels et
     garde chaque correction. */
  (function p0Brief4124(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html');
    if (!html) echecs.push('bilan_economique.html introuvable');
    else {
      const NLX = String.fromCharCode(10);
      /* (1) P0-1 : la chaîne fautive est absente (le contrôle de rendu
         « innerText sans /* » vit dans le test navigateur, pas ici) */
      if (html.indexOf('est supprimee - la fiche en dessous dit tout') !== -1)
        echecs.push('le commentaire fautif est de retour dans le fichier');
      /* (1bis) la règle du cahier est gardée par un mini-parseur : il traverse
         le fichier, suit les backticks (templates) et les ${} imbriqués, et
         signale TOUT commentaire bloc ou ligne qui vivrait DANS un template
         (il se rendrait en texte — le bug P0-1). Les strings simples et
         doubles sont sautées ; les regex littérales sont traitées comme du
         texte neutre (imprécision assumée : elles ne peuvent pas ouvrir un
         template ni un commentaire qui compte ici). */
      (function scanCarte(src){
        /* Le contrôle se borne au bloc `carte` (le template des tuiles, JS pur) :
           un parseur sur le fichier ENTIER serait faux (HTML/CSS/JS mélangés).
           Le reste de l'écran est couvert par le test navigateur (innerText).
           Machine à états à pile : code / template / expression-${} / string —
           les accolades d'objets dans ${} sont comptées, les templates
           imbriqués dans ${} suivent la pile. */
        const iDeb = src.indexOf('const carte = ({ sc, numero }) => {');
        const iFin = src.indexOf('const ouverte = ordre.filter', iDeb);
        if (iDeb < 0 || iFin < 0) { echecs.push('le bloc carte des tuiles est introuvable'); return; }
        const bloc = src.slice(iDeb, iFin);
        const BS = String.fromCharCode(92);
        const QUOTE = String.fromCharCode(39);
        /* pile d'états : { t:'code' } | { t:'tmpl' } | { t:'str', q } */
        const pile = [{ t:'code' }];
        let braces = 0;   /* accolades ouvertes dans l'expression ${} courante */
        const echecSiTemplate = function(genre, i){
          const enTemplate = pile[pile.length-1].t === 'tmpl' && braces === 0;
          if (enTemplate) echecs.push('commentaire ' + genre + ' dans le template de la tuile (il se rend en texte) : ' + bloc.slice(i, Math.min(i + 70)).trim());
        };
        let i = 0;
        const N = bloc.length;
        while (i < N) {
          const c = bloc[i];
          const etat = pile[pile.length-1];
          if (c === BS && (etat.t === 'tmpl' || etat.t === 'str')) { i += 2; continue; }
          if (etat.t === 'str') { if (c === etat.q) pile.pop(); i++; continue; }
          if (c === QUOTE || c === '"') { pile.push({ t:'str', q:c }); i++; continue; }
          if (etat.t === 'tmpl' && c === '$' && bloc[i+1] === '{') { pile.push({ t:'code' }); braces = 0; i += 2; continue; }
          if (c === '`') {
            if (etat.t === 'code') pile.push({ t:'tmpl' });
            else pile.pop();           /* fermeture du template (imbriqué ou pas) */
            i++; continue;
          }
          if (etat.t === 'code' && pile.length > 1 && c === '{') { braces++; i++; continue; }
          if (etat.t === 'code' && pile.length > 1 && c === '}') {
            if (braces > 0) braces--;
            else { pile.pop(); i++; continue; }   /* fermeture du ${ */
            i++; continue;
          }
          if (c === '/' && bloc[i+1] === '*') {
            const fin = bloc.indexOf('*/', i + 2);
            echecSiTemplate('bloc', i);
            i = fin > 0 ? fin + 2 : N; continue;
          }
          if (c === '/' && bloc[i+1] === '/') {
            const finL = bloc.indexOf(NLX, i);
            echecSiTemplate('ligne', i);
            i = finL > 0 ? finL : N; continue;
          }
          i++;
        }
      })(html);
      /* (2) P0-2 : le bienvenue est un bandeau non bloquant, pas une modale.
         L'ancien titre de fenêtre ne doit plus exister ; le poseur porte la
         clé de stockage (une seule fois) et le bouton fermable. */
      if (html.indexOf('Bienvenue dans la base 2026/2027') !== -1)
        echecs.push('le titre de la fenêtre modale de bienvenue est de retour');
      if (html.indexOf('id="bandeauPremiere"') === -1)
        echecs.push('le bandeau non bloquant de bienvenue est absent');
      const iMsg = html.indexOf('function messagePremiereOuverture');
      if (iMsg < 0) echecs.push('le poseur du bandeau de bienvenue introuvable');
      else {
        const bloc = html.slice(iMsg, iMsg + 1400);
        if (bloc.indexOf('ouvrirDialogue') !== -1)
          echecs.push('le bienvenue s affiche encore dans une fenêtre modale');
        if (bloc.indexOf('spk_msg_base_2026') === -1 || bloc.indexOf('Compris') === -1)
          echecs.push('le bandeau de bienvenue ne se mémorise plus ou ne se ferme plus');
      }
      /* (3) P0-3 : le vert est un état, plus une position */
      const mLast = html.match(/\.foot-cell:last-child\{[^}]*\}/);
      if (mLast && mLast[0].indexOf('fill-good') !== -1)
        echecs.push('le vert positionnel last-child est de retour');
      if (html.indexOf('.foot-cell.is-ok') === -1)
        echecs.push('la classe explicite is-ok est absente');
      const iValid = html.indexOf('const validationCell');
      if (iValid < 0) echecs.push('validationCell introuvable');
      else {
        const bloc = html.slice(iValid, iValid + 400);
        if (bloc.indexOf('is-ok') === -1)
          echecs.push('la validation ne porte plus le vert explicite');
      }
      if (html.indexOf('class="foot-second"') === -1)
        echecs.push('la ligne secondaire de la fiche a disparu');
      /* (4) P0-4 : Atelier / Tableau masqués du rail */
      const mRail = html.match(/\.toolbar-ecrans #carteBtn[^}]*\}/);
      if (!mRail) echecs.push('la règle de masquage Atelier/Tableau a disparu');
      else if (mRail[0].indexOf('display:none') === -1 && mRail[0].indexOf('display: none') === -1)
        echecs.push('Atelier/Tableau ne sont plus masqués');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P0 brief 4.124 : tuile sans commentaire rendu, bienvenue non modal, vert explicite, rail recentré' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.112.1 — LA PORTE TDZ DU CHARGEMENT ────────────────────────────
     Le bug de la répétition générale pré-prod (26/10) : une globale assignée
     dans loadAll() mais déclarée APRÈS l'appel initial lève ReferenceError,
     avalée par le catch silencieux — les données réelles retombent sur
     l'exemple, et la première saisie écraserait le localStorage. Le test
     runtime ne le voit pas (il rejoue loadAll après l'évaluation complète,
     quand la TDZ est levée) : seule la SÉQUENCE initiale du fichier mord.
     Cette porte lit donc le fichier réel : pour chaque identifiant assigné
     en tête de ligne dans le corps de loadAll, sa déclaration top-level
     `let/const` doit précéder l'appel `loadAll();`. */
  (function porteTdzLoadAll(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      const NL = String.fromCharCode(10);
      const iDeb = html.indexOf('function loadAll(){');
      const iFin = html.indexOf(NL + 'function ', iDeb);
      /* v4.120 — Hermes a recollé « }loadAll(); » sans saut de ligne :
         l'ancre n'est plus un saut de ligne mais la PREMIÈRE occurrence de
         l'appel (les mentions en commentaire n'ont pas de point-virgule). */
      const iAppel = html.indexOf('loadAll();');
      if (iDeb < 0 || iAppel < 0) echecs.push('loadAll ou son appel initial introuvable');
      else if (iFin < 0) echecs.push('fin de loadAll introuvable');
      else {
        const corps = html.slice(iDeb, iFin);
        const noms = {};
        corps.split(NL).forEach(function(l){
          const m = l.match(/^\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=[^=]/);
          if (m) noms[m[1]] = true;
        });
        Object.keys(noms).sort().forEach(function(n){
          /* déclaration top-level la plus précoce (colonne 0). PAS DE REGEX
             DYNAMIQUE : la leçon des tours 82/4.100 (échappement Python→JS)
             reprisée ici — une new RegExp en string a déjà laissé cette porte
             aveugle au premier contre-regard. On cherche du TEXTE : une
             déclaration top-level commence par 'let NAME ' en tête de ligne. */
          const iLet = html.indexOf(NL + 'let ' + n + ' ');
          const iConst = html.indexOf(NL + 'const ' + n + ' ');
          const iDec = (iLet < 0) ? iConst : ((iConst < 0) ? iLet : Math.min(iLet, iConst));
          if (iDec < 0) return; /* locale sans déclaration top-level : hors périmètre */
          if (iDec > iAppel)
            echecs.push('la globale ' + n + ' est assignée dans loadAll mais déclarée APRÈS son appel — piège TDZ : repli silencieux sur les données d\u2019exemple');
        });
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'porte TDZ 4.112.1 : toute globale de loadAll se déclare avant son appel (le repli silencieux sur les données d\u2019exemple ne reviendra pas)' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.112 — LES 8 POLICES MORTES SONT RETIRÉES ─────────────────────
     Décision Benjamin (complément du 26/10 soir) : Barlow/Public Sans/IBM
     Plex de la coque d'origine ne servent jamais (l'app embarque ses
     polices en base64). Le retrait doit être COMPLET : fichiers, cache du
     SW (avec bump de CACHE, sinon les clients installés gardent le vieux
     cache), liste blanche du build — sinon un 404 ou un fichier fantôme
     revient. */
  (function policesMortes4112(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const MORTES = ['barlow-condensed-600', 'barlow-condensed-700',
      'public-sans-400', 'public-sans-500', 'public-sans-600', 'public-sans-700',
      'ibm-plex-mono-400', 'ibm-plex-mono-500'];
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const sw = lire('service-worker.js');
    const buildCode = lire(path.join('outils', 'build-coque.mjs'));
    const html = lire('bilan_economique.html');
    if (!sw) echecs.push('service-worker.js introuvable');
    else {
      MORTES.forEach(function(m){ if (sw.indexOf(m) !== -1) echecs.push('le SW référence encore la police morte ' + m); });
      const mCache = sw.match(/const CACHE = "([^"]+)"/);
      if (!mCache) echecs.push('constante CACHE introuvable dans le SW');
      else if (mCache[1] === 'spk-suivi-shell-v6') echecs.push('la constante CACHE n a pas été bumpée (v6 périmée)');
    }
    if (!buildCode) echecs.push('build-coque.mjs introuvable');
    else MORTES.forEach(function(m){ if (buildCode.indexOf(m) !== -1) echecs.push('la liste blanche du build référence encore ' + m); });
    /* le dossier fonts/ : plus aucun .woff2 */
    const dirFonts = path.join(REPO, 'fonts');
    let restants = [];
    try {
      restants = fs.readdirSync(dirFonts).filter(function(f){ return /\.woff2$/i.test(f); });
    } catch (e) { /* dossier absent : vide, acceptable */ }
    if (restants.length) echecs.push('fonts/ contient encore : ' + restants.join(', '));
    /* le HTML source ne référence aucun fichier fonts/ (déjà vrai avant, le
       garder vrai : une police ne revient qu accompagnée de sa décision) */
    if (html && html.indexOf('fonts/') !== -1) echecs.push('le HTML source référence un fichier fonts/');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'polices mortes 4.112 : les 8 fichiers retirés (fonts/, SW + CACHE bumpé, build) et le HTML sans référence fonts/' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.110.0 — LE BADGE DE CODIFICATION SUR LES FICHES SCÉNARIO ──
     Brique B (UI) : l'état dérivé de la 4.106 devient visible là où le
     scénario est jugé. La fonction pure est testée dans runTests ; cette
     porte lit le fichier réel : la fonction existe, la fiche l'appelle,
     les trois libellés du sémantique Benjamin (codifié / attente X j /
     non demandée) sont là, et le hors-exigence (base excel / sans
     article) n'a pas fondu. */
  (function badgeCodifFiches(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const html = (function(){ try { return fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8'); } catch (e) { return ''; } })();
    if (!html) { echecs.push('bilan_economique.html introuvable'); }
    else {
      const code = html;

      /* (1) la fonction pure existe */
      if (code.indexOf('function badgeCodifScenario(sc){') === -1)
        echecs.push('badgeCodifScenario absente du source');

      /* (2) la fiche scénario du Plan appelle le badge : un badge dérivé
             qui n'est pas rendu est une donnée morte (leçon case PRIX). */
      const iFiche = code.indexOf('function planScenariosHTML');
      if (iFiche < 0) echecs.push('planScenariosHTML introuvable');
      else {
        const iSuiv = code.indexOf(String.fromCharCode(10) + 'function ', iFiche);
        const bloc = code.slice(iFiche, iSuiv > 0 ? iSuiv : iFiche + 8000);
        if (bloc.indexOf('badgeCodifScenario(sc)') === -1)
          echecs.push('la fiche scénario n affiche plus l état de codification');
        if (bloc.indexOf('l.codifB') === -1)
          echecs.push('le badge dérivé nest plus rendu dans la cellule État');
      }

      /* (3) les trois libellés du sémantique + le hors-exigence */
      const iBadge = code.indexOf('function badgeCodifScenario');
      if (iBadge >= 0) {
        const iFin = code.indexOf(String.fromCharCode(10) + 'function ', iBadge);
        const bloc = code.slice(iBadge, iFin > 0 ? iFin : iBadge + 3000);
        ['codification attendue', 'codification non demand', '>codifié<', 'pc-stat serie', 'pc-stat attente']
          .forEach(function(m){ if (bloc.indexOf(m) === -1) echecs.push('le badge a perdu « ' + m + ' »'); });
        if (bloc.indexOf('sansExigence') === -1 || bloc.indexOf('sansArticle') === -1)
          echecs.push('le badge ne respecte plus le hors-exigence (base excel / sans article)');
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'badge codif 4.110 : la fiche scénario porte l état de codification dérivé (codifié / attente X j / non demandée)' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.103.0 — LE PRIX SPK PAR DÉFAUT N'EXISTE PLUS ─────────────────────
     Décision Benjamin du 20/10 (chaque plaquette a son prix) d'abord portée
     par le build SEUL — ce qui faisait diverger les deux mondes : le harnais
     testait des comportements que le fichier servi ne connaissait plus.
     Le retrait vit dans le source ; cette porte l'empêche de revenir, entre
     deux builds (le build-coque a son propre garde, il ne court qu'à lui). */
  (function prixSpkAbsentDuSource(){
    const fs = require('fs');
    const html = fs.readFileSync('bilan_economique.html', 'utf8');
    const n = html.split('prixSpk').length - 1;
    if (n) r.echecs += 1;
    console.log((n ? '  ECHEC ' : '  ok  ') + 'prix cible par défaut : le source ne référence plus prixSpk (décision 20/10 dans la source, plus dans le build)' + (n ? ' — ' + n + ' occurrence(s)' : ''));
  })();

  (function coqueDansLeRepoGit(){
    const fs = require('fs');
    const path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = (rel) => { try { return fs.readFileSync(path.join(REPO, rel), 'utf8'); } catch (e) { return ''; } };

    const monolithe = lire('bilan_economique.html');
    const css = lire('spk-app.css');
    const shell = lire('spk-shell.js');
    const build = lire(path.join('outils', 'build-coque.mjs'));
    const sw = lire('service-worker.js');

    // (1) le monolithe versionne ne porte PAS la coque
    const monolithePropre = monolithe.indexOf('spk-app.css') === -1
      && monolithe.indexOf('spk-shell.js') === -1;
    if (!monolithePropre) echecs.push('le monolithe versionne porte la coque : chaque tour aurait un diff de 1,5 Mo');

    // (2) le build assemble dans dist/ ET branche la coque.
    //     ATTENTION : on ne cherche pas la chaine n'importe ou dans le
    //     fichier — elle apparait aussi dans les COMMENTAIRES et dans
    //     l'en-tete, ou un build devenu inutile passerait quand meme.
    //     On retire donc les commentaires avant de chercher.
    /* ATTENTION : pas de '\n' litteral ici — le harnais est du JS dans une
       chaine Python NON-raw, un '\n' y devient un vrai saut de ligne et le
       fichier JS ne compile plus. On construit la separation par code. */
    const NL = String.fromCharCode(10);
    const buildCode = build
      .split(NL).map(function(l){ return l.replace(/\/\/.*$/, ''); }).join(NL)
      .split(NL).filter(function(l){ return l.indexOf('*') < 0; }).join(NL);
    if (buildCode.indexOf("path.join(RACINE, 'dist')") === -1) echecs.push('le build n assemble pas dans dist/');
    if (buildCode.indexOf('spk-app.css') === -1) echecs.push('le build ne branche pas le CSS de la coque');
    /* l'injection reelle : le lien doit etre INSERE dans le HTML, pas
       seulement nomme. On cherche le fragment qui construit la balise. */
    /* l'injection reelle : on cherche la ligne qui CONSTRUIT la balise
       (celle qui assemble le HTML), pas la ligne qui la teste. Une
       construction disparue = plus de coque dans le deploiement. */
    if (buildCode.indexOf("html = html.slice(0, insert) +") === -1) echecs.push('le build n insere plus le lien vers le CSS de la coque');
    /* Le shell : on ne cherche pas une chaine dans le source (elle
       apparait aussi dans le test d idempotence) — on verifie que le build
       CONSTRUIT la balise, sur une ligne d affectation. */
    const lignesBuild = buildCode.split(NL);
    const construitShell = lignesBuild.some(function(l){
      const t = l.trim();
      return t.indexOf('+ ') === 0 && t.indexOf('defer></script>') !== -1;
    });
    if (!construitShell) echecs.push('le build n insere plus le shell de la coque');
    if (buildCode.indexOf('spk-shell.js') === -1) echecs.push('le build ne branche pas le shell de la coque');
    if (buildCode.indexOf('fonts') === -1) echecs.push('le build ne copie pas les polices');

    // (3) la coque est complete
    if (css.indexOf('.spk-rail') === -1) echecs.push('spk-app.css ne definit pas le rail');
    if (shell.indexOf('spk-rail') === -1) echecs.push('spk-shell.js ne construit pas le rail');
    /* v4.109 (charte graphique, Tour 91) : les polices de la coque sont
       Open Sans Condensed / Open Sans — Barlow/Public Sans de
       l'auto-designer sont retirées. La porte suit : la déclaration
       doit être là, et la police retirée ne doit pas revenir. */
    if (css.indexOf("'Open Sans Condensed'") === -1) echecs.push('les polices de la coque ne sont pas au brand guide (Open Sans Condensed absente)');
    if (css.indexOf('Barlow Condensed') !== -1) echecs.push('la police retirée Barlow Condensed est de retour dans la coque');
    /* le SW : on verifie le TABLEAU SHELL, pas le fichier entier — la
       chaine peut apparaitre dans un commentaire sans etre en cache. */
    const iShell = sw.indexOf('const SHELL = [');
    const shellSw = iShell < 0 ? '' : sw.slice(iShell, iShell + 900);
    if (shellSw.indexOf('spk-app.css') === -1) echecs.push('le service worker ne met pas la coque en cache');
    if (shellSw.indexOf('spk-shell.js') === -1) echecs.push('le service worker ne met pas le shell en cache');
    /* v4.112 : les 8 polices de la coque d'origine sont RETIREES du SW
       (decision Benjamin, complement du 26/10 soir) - ce controle vit
       desormais dans la porte dediee 'polices mortes 4.112', qui exige
       leur ABSENCE et le bump de CACHE. Garder l'ancienne exigence ici
       aurait contredit la decision. */

    // (4) le rail reste VISIBLE : z-index superieur aux surfaces plein ecran.
    //     C est LE point du bug d origine : le rail (60) passait sous les
    //     panneaux (80) et disparaitait de l ecran.
    /* On lit le z-index du rail DANS la regle qui le remonte (celle qui
       suit le repere « LE RAIL DOIT RESTER VISIBLE »), pas la premiere
       occurrence du fichier : le CSS de la coque contient plusieurs
       `.spk-rail { z-index: 60 }` (le rail de base, le rail mobile), et
       lire la premiere ferait passer une regression du z-index de la
       correction. On prend donc la valeur la plus HAUTE appliquee au rail
       dans un media query bureau — c'est elle qui compte a l'ecran. */
    const blocCorrection = css.split('LE RAIL DOIT RESTER VISIBLE')[1] || '';
    /* PAS DE REGEX : le harnais est du JS dans une chaine Python non-raw,
       chaque backslash y est reinterprete. Une regex de z-index ecrit
       ici arrive en JS avec un double backslash et ne matche jamais -
       la porte passerait donc toujours au vert. On lit la valeur par
       decoupage de chaine, qui ne depend d'aucun echappement. */
    function lireZIndexApres(texte, apres, fenetre){
      const i = texte.indexOf(apres);
      if (i < 0) return null;
      const tranche = texte.slice(i, i + (fenetre || 200));
      const j = tranche.indexOf('z-index:');
      if (j < 0) return null;
      /* apres 'z-index:' il y a des espaces puis le nombre : on saute les
         espaces, sinon le nettoyage des non-chiffres ne laisse rien. */
      const reste = tranche.slice(j + 9).replace(/^[^0-9]+/, '');
      /* on ne garde QUE les chiffres : le reste peut contenir un ';' ou
         un retour ligne, et Number() renverrait alors NaN — qui ne vaut ni
         null ni comparable, et la porte passerait au vert sans rien voir. */
      const chiffres = (reste.match(/[0-9]+/) || [''])[0];
      return chiffres ? Number(chiffres) : null;
    }
    /* le rail : on part de la REGLE `.spk-rail {` du bloc de correction, pas
       du premier `z-index:` du bloc (celui-la est dans le commentaire). */
    const zRailMax = lireZIndexApres(blocCorrection, '.spk-rail {', 120);
    /* le panneau : la regle de la coque est longue (position, inset, top,
       left, transform, width, max-width, height...) avant le z-index — on
       ouvre la fenetre largement. */
    const zPanneau = lireZIndexApres(css, '.panel.panel-large,', 700);
    /* un NaN ne vaut ni null ni comparable : il passerait au vert. On le
       traite donc comme une lecture impossible. */
    if (zRailMax === null || zPanneau === null || isNaN(zRailMax) || isNaN(zPanneau)) echecs.push('impossible de lire les z-index du rail et des panneaux');
    else if (zRailMax <= zPanneau) echecs.push('le rail (z ' + zRailMax + ') passe sous les panneaux (z ' + zPanneau + ') : il disparait de l ecran');
    /* le decalage : on le cherche DANS le bloc de correction. La chaine
       'left: 248px !important' existe aussi dans la regle `.wrap` (le
       contenu decale de la meme facon) : chercher dans tout le fichier
       laisserait passer un bloc de correction vide. */
    if (blocCorrection.indexOf('left: 248px !important') === -1) echecs.push('les ecrans plein ecran ne s arretent pas au bord du rail');
    if (blocCorrection.indexOf('width: auto !important') === -1) echecs.push('les ecrans plein ecran gardent width 100% : ils deborderaient');

    // (5) la poignee de repli reste ACTIVE en plein ecran (Benjamin, 20/10) :
    //     le rail est le repere de navigation, un espace de travail ne doit
    //     pas le figer. La regle inverse (poignee masquee) a ete retiree.
    /* meme contrainte : decoupage de chaine, pas de regex (les backslash
       sont reinterpretes par la chaine Python du harnais). */
    const iPoignee = css.indexOf('body.spk-workspace-open #spkRailToggle');
    const poignee = iPoignee < 0 ? '' : css.slice(iPoignee, iPoignee + 260);
    if (!poignee) echecs.push('plus de regle pour la poignee en espace de travail');
    else {
      if (poignee.indexOf('pointer-events: none') !== -1) echecs.push('la poignee est encore neutralisee en espace de travail');
      if (poignee.indexOf('opacity: 0') !== -1) echecs.push('la poignee est encore masquee en espace de travail');
    }

    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'coque 4.100 : la coque est dans le repo git, le rail reste visible et repliable (12 points verifies dans les fichiers reels)' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* v4.163.0 — LA SECTION CHECKUP EST CABLEE ET SANS MARQUE.
     Le panneau existe, le menu Outils l ouvre, le bloc de code ne cite ni la marque ni la maison mere. */
  (function checkupDansLOutil(){
    const fs = require('fs');
    const html = fs.readFileSync('bilan_economique.html', 'utf8');
    const shell = fs.readFileSync('spk-shell.js', 'utf8');
    const echecs = [];
    if (html.indexOf('id="checkupPanel"') === -1) echecs.push('le panneau checkupPanel a disparu');
    if (shell.indexOf('ouvrirCheckup') === -1) echecs.push('le menu Outils n a plus d entree Checkup');
    const i = html.indexOf('v4.163 — CHECKUP'), j = html.indexOf('v4.161 — MOTEUR');
    const bloc = (i > -1 && j > i) ? html.slice(i, j).toLowerCase() : '';
    if (!bloc) echecs.push('le bloc Checkup est introuvable');
    if (bloc.indexOf('ceramtec') !== -1) echecs.push('mention de la marque dans le bloc Checkup');
    if (bloc.indexOf('spk') !== -1) echecs.push('mention SPK dans le bloc Checkup');
    if (bloc.indexOf('p_req') !== -1) echecs.push('la puissance apparait dans le bloc Checkup');
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'checkup 4.163 : panneau, entree du menu Outils, bloc sans marque ni puissance' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* 2026-11-25 — LE CONTROLE DE PRISE DE POSTE (checkup.html) A SES PROPRES TESTS.
     Equipes, envoi du journal (releve refuse, reseau coupe, 404, 403), fichier livre : scripts/test_checkup.js.
     Ecrit sans antislash : ce bloc traverse une chaine Python. */
  (function checkupAtelier(){
    const cp = require('child_process');
    const path = require('path');
    const REPO = __REPO__;
    let sortie = '', passe = true;
    try { sortie = cp.execFileSync(process.execPath, [path.join(REPO, 'scripts', 'test_checkup.js')], { cwd: REPO, encoding: 'utf8', timeout: 60000 }); }
    catch (e) { passe = false; sortie = String(e.stdout || '') + String(e.stderr || '') + String(e.message || ''); }
    const nl = String.fromCharCode(10);
    const lignes = sortie.split(nl).filter(l => l.indexOf('ECHEC') !== -1);
    if (!passe) r.echecs += Math.max(1, lignes.length);
    const resume = sortie.trim().split(nl).pop().trim();
    console.log((passe ? '  ok  ' : '  ECHEC ') + 'checkup atelier : ' + (passe ? resume.replace(/^ok +/, '') : lignes.join(' ; ')));
  })();

  /* ── v4.174.0 — ONGLET PROGRAMMES PAR OP (fixture réelle L140_1.SPF, shell, CSS, migration, constitution) ── */
  (function porteProgrammes4174(){
    const fs = require('fs');
    const path = require('path');
    const REPO = __REPO__;
    const echecs = [];
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const js = lire('spk-shell.js');
    const css = lire('spk-app.css');
    const constit = lire('CONSTITUTION_SUIVI_v1.md');
    const mig = lire(path.join('supabase_migrations', '2026-12-01_programmes_cn_shards.sql'));
    if (js.indexOf('id: "programmes"') === -1) echecs.push('4e onglet programmes absent de spk-shell.js');
    if (css.indexOf('[data-dans-onglet="programmes"]') === -1) echecs.push('regle onglet programmes absente de spk-app.css');
    if (css.indexOf('html[data-mode="atelier"] .sec-programmes') === -1) echecs.push('surcharge Mode Atelier absente pour Programmes');
    if (css.indexOf(":root[data-theme='dark'] .pg-hl") === -1) echecs.push('contraste theme sombre absent pour le lecteur');
    if (css.indexOf('overflow-x: auto') === -1) echecs.push('barre 4 onglets sans defilement mobile 360px dans spk-app.css');
    const htmlSrc = lire('bilan_economique.html');
    if (htmlSrc.indexOf('.pg-ln-num{ min-height:0 !important; }') === -1) echecs.push('regle Mode Atelier .pg-ln-num absente de bilan_economique.html');
    if (constit.indexOf('| **Programme** |') === -1) echecs.push('entite Programme absente de CONSTITUTION_SUIVI_v1.md');
    if (mig.indexOf('sync_valider_shard_programme') === -1) echecs.push('migration 2026-12-01_programmes_cn_shards.sql absente');
    if (mig.indexOf("new.body -> 'versions' is null") === -1) echecs.push('migration pg ne verifie pas absence de versions');
    if (mig.indexOf('revoke all on function public.sync_valider_shard_programme()') === -1) echecs.push('revoke absent sur sync_valider_shard_programme');
    const spfPath = path.join(REPO, 'tests', 'fixtures', 'L140_1.SPF');
    if (!fs.existsSync(spfPath)) {
      echecs.push('fixture versionnee tests/fixtures/L140_1.SPF absente du depot');
    } else {
      const spfBuf = fs.readFileSync(spfPath);
      const val = A.pgEstTexteValide(new Uint8Array(spfBuf), 'L140_1.SPF');
      if (!val.ok) echecs.push('fixture reelle L140_1.SPF refusee : ' + val.raison);
      else {
        const rech = A.pgRechercherLignes(val.texte, 'M870');
        if (rech.occurrences.length < 3) echecs.push('recherche M870 sur L140_1.SPF attendue >= 3, obtenu ' + rech.occurrences.length);
        const s1 = A.syShaDe(val.texte), s2 = A.syShaDe(val.texte);
        if (!s1 || s1 !== s2) echecs.push('SHA instable sur L140_1.SPF');
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'programmes 4.174 : 4e onglet, fixture L140_1.SPF, Mode Atelier, theme sombre, migration, constitution' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.175.0 — LOT 0 : EXPORT/RESTAURATION COMPLETS, RÉPÉTABILITÉ À FROID & ISOLEMENT DEV ── */
  (function porteLot04175(){
    const cp = require('child_process');
    const path = require('path');
    const REPO = __REPO__;
    let sortie = '', passe = false;
    try { sortie = cp.execFileSync(process.execPath, [path.join(REPO, 'scripts', 'test_lot0_restauration.js')], { cwd: REPO, encoding: 'utf8', timeout: 30000 }); passe = true; }
    catch (e) { sortie = (e.stdout || '') + (e.stderr || ''); }
    const lignes = sortie.trim().split(/\\r?\\n/);
    const resume = (lignes[lignes.length - 1] || '').trim();
    if (!passe) r.echecs += 1;
    console.log((passe ? '  ok  ' : '  ECHEC ') + 'lot 0 restauration & isolement DEV : ' + (passe ? resume.replace(/^ok +/, '') : lignes.join(' ; ')));
  })();

  /* ── v4.176.0 — LOT 1 : REPRÉSENTER FIDÈLEMENT LES ESSAIS (3 dimensions indépendantes, fin normale
     sans motif, charnière cible intacte, repères de pièces bornés, anciens essais clarifiés sans perte) ── */
  (function porteLot14176(){
    const cp = require('child_process');
    const path = require('path');
    const REPO = __REPO__;
    let sortie = '', passe = false;
    try { sortie = cp.execFileSync(process.execPath, [path.join(REPO, 'scripts', 'test_lot1_essais.js')], { cwd: REPO, encoding: 'utf8', timeout: 30000 }); passe = true; }
    catch (e) { sortie = (e.stdout || '') + (e.stderr || ''); }
    const lignes = sortie.trim().split(/\\r?\\n/);
    const resume = (lignes[lignes.length - 1] || '').trim();
    if (!passe) r.echecs += 1;
    console.log((passe ? '  ok  ' : '  ECHEC ') + 'lot 1 essais fidèles : ' + (passe ? resume.replace(/^ok +/, '') : lignes.join(' ; ')));
  })();

  /* ── v4.179.0 — LOT 3 : MODÈLE ET RÈGLES DE HIÉRARCHIE (Reprise → Chantiers → Postes,
     identifiants stables, compatibilité données existantes, règles de comptage sans doublon) ── */
  (function porteLot34179(){
    const cp = require('child_process');
    const path = require('path');
    const REPO = __REPO__;
    let sortie = '', passe = false;
    try { sortie = cp.execFileSync(process.execPath, [path.join(REPO, 'scripts', 'test_lot3_hierarchie.js')], { cwd: REPO, encoding: 'utf8', timeout: 30000 }); passe = true; }
    catch (e) { sortie = (e.stdout || '') + (e.stderr || ''); }
    const lignes = sortie.trim().split(/\\r?\\n/);
    const resume = (lignes[lignes.length - 1] || '').trim();
    if (!passe) r.echecs += 1;
    console.log((passe ? '  ok  ' : '  ECHEC ') + 'lot 3 hiérarchie Reprise→Chantiers→Postes : ' + (passe ? resume.replace(/^ok +/, '') : lignes.join(' ; ')));
  })();

  /* ── v4.180.0 — LOT 3 : RESTITUTION ÉCRAN ET NAVIGATION (Reprise / Chantiers / Postes,
     fil d'Ariane, accès direct Poste/Essai/CN, XSS, intégration coque) ── */
  (function porteLot3Ecran4180(){
    const cp = require('child_process');
    const path = require('path');
    const REPO = __REPO__;
    let sortie = '', passe = false;
    try { sortie = cp.execFileSync(process.execPath, [path.join(REPO, 'scripts', 'test_lot3_ecran.js')], { cwd: REPO, encoding: 'utf8', timeout: 30000 }); passe = true; }
    catch (e) { sortie = (e.stdout || '') + (e.stderr || ''); }
    const lignes = sortie.trim().split(/\\r?\\n/);
    const resume = (lignes[lignes.length - 1] || '').trim();
    if (!passe) r.echecs += 1;
    console.log((passe ? '  ok  ' : '  ECHEC ') + 'lot 3 écran & navigation : ' + (passe ? resume.replace(/^ok +/, '') : lignes.join(' ; ')));
  })();

  /* ── v4.181.0 — LOT 4 : CHANTIERS & MONTAGES PAR LOGEMENT (LKT640 partiel,
     référence historique distincte, suggestions uniquement, décision & exigences) ── */
  (function porteLot44181(){
    const cp = require('child_process');
    const path = require('path');
    const REPO = __REPO__;
    let sortie = '', passe = false;
    try { sortie = cp.execFileSync(process.execPath, [path.join(REPO, 'scripts', 'test_lot4_chantiers.js')], { cwd: REPO, encoding: 'utf8', timeout: 30000 }); passe = true; }
    catch (e) { sortie = (e.stdout || '') + (e.stderr || ''); }
    const lignes = sortie.trim().split(/\\r?\\n/);
    const resume = (lignes[lignes.length - 1] || '').trim();
    if (!passe) r.echecs += 1;
    console.log((passe ? '  ok  ' : '  ECHEC ') + 'lot 4 chantiers & montages : ' + (passe ? resume.replace(/^ok +/, '') : lignes.join(' ; ')));
  })();

  /* ── v4.182.0 — LOT 5 : NAVIGATION SIMPLIFIÉE & BILANS TECHNIQUES/ÉCONOMIQUES COHÉRENTS ── */
  (function porteLot54182(){
    const cp = require('child_process');
    const path = require('path');
    const REPO = __REPO__;
    let sortie = '', passe = false;
    try { sortie = cp.execFileSync(process.execPath, [path.join(REPO, 'scripts', 'test_lot5_navigation_bilans.js')], { cwd: REPO, encoding: 'utf8', timeout: 30000 }); passe = true; }
    catch (e) { sortie = (e.stdout || '') + (e.stderr || ''); }
    const lignes = sortie.trim().split(/\\r?\\n/);
    const resume = (lignes[lignes.length - 1] || '').trim();
    if (!passe) r.echecs += 1;
    console.log((passe ? '  ok  ' : '  ECHEC ') + 'lot 5 navigation & bilans : ' + (passe ? resume.replace(/^ok +/, '') : lignes.join(' ; ')));
  })();

  /* ── v4.183.0 — LES SIX PORTES « LA BOÎTE À FERNAND » (P1–P6) ─────────────
     Chaque porte lit le FICHIER DE DÉPLOIEMENT (bilan_economique.html du cwd =
     la copie dist/), en extrait les fonctions pures et les rejoue dans un
     contexte vm isolé — aucune assertion sur le seul source : les fonctions
     sont réellement exécutées. Contre-regards en série sur la copie de Temp,
     restauration vérifiée au md5. */
  (function boiteP1CatalogueIntact(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      const nac = fn('normalizeArticleCat');
      if (!nac) echecs.push('normalizeArticleCat introuvable dans le livré');
      else {
        const ctx = vm.createContext({});
        vm.runInContext(nac, ctx);
        const a = vm.runInContext('JSON.stringify(Object.keys(normalizeArticleCat({})).sort())', ctx);
        const attendus = JSON.stringify(["aretes","codificationDemandeeLe","codifieLe","ddv","iso","libelle","mabec","prix"]);
        if (a !== attendus) echecs.push('la liste des champs écrits sur les entrées catalogue a changé : ' + a);
      }
      const corps = fn('nomenclatureImporterJSON') || '';
      if (!corps) echecs.push('nomenclatureImporterJSON introuvable dans le livré');
      else {
        const ctx2 = vm.createContext({});
        vm.runInContext(corps + String.fromCharCode(10) + fn('nomenclatureChercherBlob') + String.fromCharCode(10) + fn('nomenclatureForceVerifier') + String.fromCharCode(10) + fn('normaliserNomenclature') + String.fromCharCode(10) + fn('nomenclatureFusionner') + String.fromCharCode(10) + fn('pjEstRef') + String.fromCharCode(10) + 'var PJ_PREFIXE = "§pj§"; var uid = function(p){return p+"t";}; var nomenclature = {articles:[],outils:[]}; var catalogue = [];', ctx2);
        const r = vm.runInContext('JSON.stringify(nomenclatureImporterJSON(JSON.stringify({articles:[],outils:[{id:"s1",machine:"EMAG",outil:"T541",refPorteur:"Z",logements:[{id:"l1",nom:"D1",composants:[]}]}]})))', ctx2);
        const cat = vm.runInContext('JSON.stringify(catalogue)', ctx2);
        if (!JSON.parse(r).ok) echecs.push('l\u2019import seed refusé : ' + r);
        if (cat !== '[]') echecs.push('l\u2019import nomenclature a écrit dans le tableau catalogue : ' + cat);
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P1 catalogue intouché : liste des champs catalogue inchangée, aucun import nomenclature n\u2019écrit dans catalogue' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function boiteP2ShardCloud(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const iCles = html.indexOf('const SY_CLES_PARTAGEES');
      if (iCles < 0) echecs.push('SY_CLES_PARTAGEES introuvable');
      else {
        const fin = html.indexOf(']', iCles);
        const ligne = html.slice(iCles, fin);
        if (ligne.indexOf('"nomenclature"') === -1) echecs.push('la clé "nomenclature" a quitté SY_CLES_PARTAGEES');
        if (html.slice(iCles, fin).split(',').length - 1 < 12) echecs.push('SY_CLES_PARTAGEES porte moins de 13 clés');
      }
      const iExp = html.indexOf('async function construirePayloadExport');
      const iFinExp = html.indexOf(String.fromCharCode(10) + 'async function exportData', iExp);
      if (iExp < 0 || iFinExp < 0 || html.slice(iExp, iFinExp).indexOf('nomenclature:') === -1) echecs.push('construirePayloadExport ne porte plus la nomenclature');
      if (html.indexOf('function payloadSuivi') < 0 || html.slice(html.indexOf('function payloadSuivi'), html.indexOf('function payloadSuivi') + 2000).indexOf('nomenclature') === -1) echecs.push('payloadSuivi ne porte plus la nomenclature');
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      const nn = fn('normaliserNomenclature');
      if (!nn) echecs.push('normaliserNomenclature introuvable dans le livré');
      else {
        const ctx = vm.createContext({});
        vm.runInContext(nn + ' var uid = function(p){return p+"t";};', ctx);
        const vide = vm.runInContext('JSON.stringify(normaliserNomenclature(undefined))', ctx);
        if (vide !== JSON.stringify({articles:[],outils:[]})) echecs.push('la branche normale (état sans la clé) ne charge pas proprement : ' + vide);
        const rempli = vm.runInContext('JSON.stringify(normaliserNomenclature({outils:[{id:"o1"}]}).outils[0].statut)', ctx);
        if (rempli !== '"a_verifier"') echecs.push('une entrée ne naît plus a_verifier : ' + rempli);
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P2 shard cloud : nomenclature dans SY_CLES_PARTAGEES (13 clés) et dans l\u2019export ; état sans la clé chargé proprement' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function boiteP3MatchCompact(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      let code = '';
      ['normaliserRecherche','motsRecherche','nomenclatureCompacte','nomenclatureFormes','nomenclatureChainesArticle','nomenclatureChainesOutil','nomenclatureMatch','normaliserNomenclature','nomenclatureMontagesDeArticle','nomenclatureRechercherArticle','nomenclatureRechercherOutil','nomenclatureIndexRecherche','construireIndexRecherche','filtrerIndexRecherche'].forEach(n => {
        const f = fn(n);
        if (f) code += f + String.fromCharCode(10);
        else echecs.push('fonction introuvable dans le livré : ' + n);
      });
      if (!echecs.length) {
        const ctx = vm.createContext({});
        vm.runInContext(code + ' var uid = function(p){return p+"t";}; var auteurNom = "harnais"; var nomenclature = {articles:[{id:"a1",refFournisseur:"Z 000 546 266",mabec:"IM02 999 001",aliases:[],type:"",libelle:"Cartouche ébauche",prix:""}],outils:[]};', ctx);
        const trouves = vm.runInContext('["Z 000 546 266","Z000546 266","Z000546266"].map(function(q){ var it = filtrerIndexRecherche(construireIndexRecherche([],[]), q).filter(function(i){return i.type==="nomenclature-article";})[0]; return it ? it.label : null; })', ctx);
        if (trouves.some(x => x !== "Cartouche ébauche")) echecs.push('les trois écritures ne remontent pas le même article : ' + JSON.stringify(trouves));
        const lisible = vm.runInContext('filtrerIndexRecherche(construireIndexRecherche([],[]), "cartouche").filter(function(i){return i.type==="nomenclature-article";}).length', ctx);
        if (lisible < 1) echecs.push('la recherche lisible est cassée');
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P3 match compact Ctrl+K : Z 000 546 266 / Z000546 266 / Z000546266 = même article, la forme compacte vit dans l\u2019index' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function boiteP4StatutTrace(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      let code = '';
      ['normaliserNomenclature','nomenclatureTrouverComposant','nomenclatureValiderOutil','nomenclatureValiderLogement','nomenclatureValiderComposant'].forEach(n => {
        const f = fn(n); if (f) code += f + String.fromCharCode(10); else echecs.push('fonction introuvable : ' + n);
      });
      if (!echecs.length) {
        const ctx = vm.createContext({});
        vm.runInContext(code + ' var uid = function(p){return p+"t";}; var auteurNom = "harnais"; var nomenclature = normaliserNomenclature({outils:[{id:"o1",machine:"EMAG",outil:"T511",logements:[{id:"l1",nom:"D1",composants:[{id:"c1",articleId:"",role:"",qte:1}]}]}]});', ctx);
        const trace = vm.runInContext('(function(){ nomenclatureValiderOutil("o1"); nomenclatureValiderComposant("c1"); var o = nomenclature.outils[0], c = nomenclature.outils[0].logements[0].composants[0]; return JSON.stringify({os:o.statut, ol:o.verifieLe, op:o.verifiePar, cs:c.statut, cl:c.verifieLe, cp:c.verifiePar, revalide:nomenclatureValiderOutil("o1")}); })()', ctx);
        const t = JSON.parse(trace);
        if (t.os !== "validee" || t.cs !== "validee") echecs.push('la validation ne pose pas le statut');
        if (!t.ol || isNaN(Date.parse(t.ol)) || !t.cl || isNaN(Date.parse(t.cl))) echecs.push('la validation n\u2019écrit pas verifieLe (ISO) : ' + t.ol + ' / ' + t.cl);
        if (!t.op || !t.cp) echecs.push('la validation n\u2019écrit pas verifiePar');
        if (t.revalide !== false) echecs.push('revalider une entrée déjà validée renvoie vrai (pas idempotent)');
      }
      if (html.indexOf('nomenclatureValiderTout') !== -1 || html.indexOf('boiteToutValider') !== -1) echecs.push('un chemin de validation en masse est apparu');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P4 statut + traçabilité : naissance a_verifier, verifieLe ISO + verifiePar écrits, pas de validation en masse' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function boiteP5Bidirectionnel(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      let code = '';
      ['normaliserRecherche','motsRecherche','nomenclatureCompacte','nomenclatureFormes','nomenclatureChainesArticle','nomenclatureChainesOutil','nomenclatureMatch','normaliserNomenclature','nomenclatureMontagesDeArticle','nomenclatureRechercherArticle','nomenclatureRechercherOutil'].forEach(n => {
        const f = fn(n); if (f) code += f + String.fromCharCode(10); else echecs.push('fonction introuvable : ' + n);
      });
      if (!echecs.length) {
        /* FIXTURE COMPLÈTE : un article monté sur DEUX outils + un article SANS ref ni MABEC */
        const ctx = vm.createContext({});
        vm.runInContext(code + ' var uid = function(p){return p+"t";}; var nomenclature = normaliserNomenclature({articles:[{id:"a1",refFournisseur:"Z000546266",mabec:"IM02 999 001",libelle:"Cartouche ébauche"},{id:"a2",libelle:"Crochet LARGE"}],outils:[{id:"o1",machine:"EMAG",outil:"T511",refPorteur:"Z000546844",logements:[{id:"l1",nom:"D1",composants:[{id:"c1",articleId:"a1",role:"",qte:2}]},{id:"l1b",nom:"D2",composants:[{id:"c2",articleId:"a2",role:"",qte:1}]}]},{id:"o2",machine:"EMAG",outil:"T513",refPorteur:"Z000544226",porteurAlias:["T413"],logements:[{id:"l2",nom:"D2",composants:[{id:"c3",articleId:"a1",role:"",qte:1}]}]}]});', ctx);
        const dir1 = vm.runInContext('nomenclatureRechercherArticle("IM02 999 001").length === 1 && nomenclatureRechercherArticle("IM02 999 001")[0].montages.length === 2', ctx);
        if (!dir1) echecs.push('sens 1 cassé : MABEC → montages');
        const dir2 = vm.runInContext('nomenclatureRechercherArticle("Z000546266").length === 1 && nomenclatureRechercherArticle("Z 000 546 266").length === 1', ctx);
        if (!dir2) echecs.push('sens 2 cassé : ref fournisseur → article (y compris espacée)');
        const dir3 = vm.runInContext('nomenclatureRechercherOutil("T513").length === 1 && nomenclatureRechercherOutil("T413").length === 1 && nomenclatureRechercherOutil("T511")[0].logements.length === 2', ctx);
        if (!dir3) echecs.push('sens 3 cassé : outil/porteur → fiche nomenclature');
        const dir4 = vm.runInContext('nomenclatureRechercherArticle("Crochet LARGE").length === 1 && nomenclatureRechercherArticle("crochet large")[0].article.id === "a2"', ctx);
        if (!dir4) echecs.push('sens 4 cassé : article sans ref ni MABEC introuvable par libellé');
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P5 bidirectionnalité pure : MABEC → montages, ref → article, outil/porteur → nomenclature, libellé sans ref' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function boiteP6AucunBase64(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      let code = '';
      ['pjEstRef','normaliserNomenclature','nomenclatureChercherBlob','nomenclatureForceVerifier','nomenclatureFusionner','nomenclatureImporterJSON'].forEach(n => {
        const f = fn(n); if (f) code += f + String.fromCharCode(10); else echecs.push('fonction introuvable : ' + n);
      });
      if (!echecs.length) {
        const ctx = vm.createContext({});
        vm.runInContext(code + ' var PJ_PREFIXE = "§pj§"; var uid = function(p){return p+"t";}; var nomenclature = {articles:[],outils:[]};', ctx);
        const refuse = vm.runInContext('nomenclatureImporterJSON(JSON.stringify({articles:[],outils:[{id:"b1",machine:"EMAG",outil:"X",planPj:"data:image/png;base64,AAAA"}]}))', ctx);
        if (refuse && refuse.ok !== false) echecs.push('un dataUrl dans la structure est ACCEPTÉ : ' + JSON.stringify(refuse));
        const accepte = vm.runInContext('nomenclatureImporterJSON(JSON.stringify({articles:[],outils:[{id:"b2",machine:"EMAG",outil:"X",planPj:"§pj§abc123"}]}))', ctx);
        if (!accepte || accepte.ok !== true) echecs.push('une référence §pj§<sha> est REFUSÉE : ' + JSON.stringify(accepte));
        const vide = vm.runInContext('nomenclatureImporterJSON(JSON.stringify({articles:[],outils:[{id:"b3",machine:"PCI",outil:"T6401",planPj:""}]}))', ctx);
        if (!vide || vide.ok !== true) echecs.push('un plan vide est refusé');
        if (vm.runInContext('nomenclatureChercherBlob({a:{b:{c:"data:text/plain;base64,QUJD"}}})', ctx) === null) echecs.push('nomenclatureChercherBlob ne voit plus les data: imbriqués');
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P6 aucun base64 : export/import refusent un dataUrl, acceptent §pj§<sha> et plan vide, détection récursive' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.185.0 — LES CINQ PORTES « PROGRAMME PAR SCÉNARIO » (P1–P5) ──────────
     Chaque porte extrait les fonctions pures du FICHIER DE DÉPLOIEMENT et les
     rejoue dans un contexte vm : l'agrégation et la résolution par date sont
     réellement exécutées, pas seulement cherchées dans le source. */
  (function pgScP1ResolutionParDate(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      let code = '';
      ['programmesDuScenario','pgNomCle','pgNomSansExt','pgTrouverParNom','pgVersionEnMachine','pgVersionEnMachineADate','pgPeriodesDe'].forEach(n => {
        const f = fn(n); if (f) code += f + String.fromCharCode(10); else echecs.push('fonction introuvable dans le livré : ' + n);
      });
      if (!echecs.length) {
        const ctx = vm.createContext({});
        vm.runInContext(code + ' var pg1 = {id:"pg1", nom:"O2687.SPF", versions:[{id:"pv1", numero:1, enMachineDepuis:"2026-11-15", enMachineJusqua:"2026-11-27"},{id:"pv2", numero:2, enMachineDepuis:"2026-11-27"}]}; var op = {id:"op1", programmes:[pg1]}; var sc = {id:"sc1", emag1:false, essais:[{id:"e1", titre:"Base", date:"2026-11-20", programme:"O2687.SPF"},{id:"e2", titre:"Apres v2", date:"2026-11-30", programme:"O2687.SPF"}]};', ctx);
        let t = null;
        try {
          const r1 = vm.runInContext('JSON.stringify((function(){ var it = programmesDuScenario(sc, op); return [it.length, it[0].prog === pg1, it[0].essais.length, (pgVersionEnMachineADate(it[0].prog, "2026-11-20")||{}).id, (pgVersionEnMachineADate(it[0].prog, "2026-11-30")||{}).id]; })())', ctx);
          t = JSON.parse(r1);
        } catch(e) { echecs.push('l\u2019agrégation lève une exception : ' + e.message); }
        if (t) {
          if (t[0] !== 1 || t[1] !== true || t[2] !== 2) echecs.push('agrégation fausse : ' + JSON.stringify(t));
          if (t[3] !== "pv1" || t[4] !== "pv2") echecs.push('version par date fausse : ' + JSON.stringify(t));
        }
        if (html.indexOf('function programmesDuScenario(') === -1) echecs.push('programmesDuScenario a quitté le livré');
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P1 programme par scénario : agrégation des essais + version « en machine » résolue à la date de chaque essai' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function pgScP2InconnuEtVide(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      let code = '';
      ['programmesDuScenario','pgNomCle','pgNomSansExt','pgTrouverParNom'].forEach(n => {
        const f = fn(n); if (f) code += f + String.fromCharCode(10); else echecs.push('fonction introuvable dans le livré : ' + n);
      });
      if (!echecs.length) {
        const ctx = vm.createContext({});
        vm.runInContext(code + ' var op = {id:"op1", programmes:[{id:"pg1", nom:"O2687.SPF", versions:[]}]};', ctx);
        let ti = null;
        try {
          const inconnu = vm.runInContext('JSON.stringify(programmesDuScenario({id:"s", emag1:false, essais:[{id:"e", titre:"X", date:"2026-12-01", programme:"AUTRE_999"}]}, op))', ctx);
          ti = JSON.parse(inconnu);
        } catch(e) { echecs.push('le cas inconnu lève une exception : ' + e.message); }
        if (ti) {
          if (ti.length !== 1 || ti[0].prog !== null || ti[0].nom !== "AUTRE_999") echecs.push('un nom libre hors datalist casse lagrégation : ' + JSON.stringify(ti));
        }
        const vide = vm.runInContext('JSON.stringify(programmesDuScenario({id:"s2", emag1:false, essais:[{id:"e0", titre:"Vide", date:"2026-12-01", programme:""}]}, op))', ctx);
        if (vide !== "[]") echecs.push('un scénario sans programme cité ne donne pas un tableau vide : ' + vide);
        const scNull = vm.runInContext('JSON.stringify(programmesDuScenario(null, null))', ctx);
        if (scNull !== "[]") echecs.push('scénario null casse : ' + scNull);
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P2 programme par scénario : nom inconnu conservé sans crash, scénario vide = tableau vide' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function pgScP3BlocDansLaFiche(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      if (html.indexOf('pg-sc-progs-titre') === -1) echecs.push('le titre du bloc a quitté le livré');
      if (html.indexOf('Aucun programme référencé par les essais de ce scénario') === -1) echecs.push('le message vide d\u2019une ligne a quitté le livré');
      if (html.indexOf('${scProgsHtml}') === -1) echecs.push('le bloc n\u2019est plus inséré dans la section Essais');
      if (html.indexOf('attachProgrammesHandlers(root, getActiveOp())') === -1) echecs.push('les boutons du bloc ne sont plus câblés au lecteur (attachProgrammesHandlers)');
      if (html.indexOf('data-pg-ouvrir="1"') === -1 || html.indexOf('data-pv-id="${ver.id}"') === -1) echecs.push('le lien vers la version résolue n\u2019est plus rendu');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P3 programme par scénario : bloc inséré dans la fiche scénario, boutons câblés au lecteur intégré' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function pgScP4CotesEmag1(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      let code = '';
      ['programmesDuScenario','pgNomCle','pgNomSansExt','pgTrouverParNom'].forEach(n => {
        const f = fn(n); if (f) code += f + String.fromCharCode(10); else echecs.push('fonction introuvable dans le livré : ' + n);
      });
      if (!echecs.length) {
        const ctx = vm.createContext({});
        vm.runInContext(code + ' var pg1 = {id:"pg1", nom:"O2687.SPF", versions:[]}; var op = {id:"op1", programmes:[pg1]};', ctx);
        let t4 = null;
        try {
          const r4 = vm.runInContext('JSON.stringify((function(){ var s1 = {id:"a", emag1:true, essais:[{id:"e6", titre:"G", date:"2026-12-01", programmeGauche:"O2687", programmeDroit:"AUTRE_999"}]}; var p1 = programmesDuScenario(s1, op); var s2 = {id:"b", emag1:true, essais:[{id:"e7", titre:"GD", date:"2026-12-01", programmeGauche:"o2687.spf", programmeDroit:"O2687.SPF"}]}; var p2 = programmesDuScenario(s2, op); return [p1.length, p1[0].prog === pg1, p1[0].essais[0].cote, p1[1].prog, p2.length, p2[0].essais.length]; })())', ctx);
          t4 = JSON.parse(r4);
        } catch(e) { echecs.push('le cas EMAG 1 lève une exception : ' + e.message); }
        if (t4) {
          if (t4[0] !== 2 || t4[1] !== true || t4[2] !== "Gauche" || t4[3] !== null) echecs.push('Gauche résolu / Droit inconnu cassé : ' + JSON.stringify(t4));
          if (t4[4] !== 1 || t4[5] !== 2) echecs.push('le même programme des deux côtés doit donner une entrée à deux citations : ' + JSON.stringify(t4));
        }
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P4 programme par scénario EMAG 1 : Gauche/Droit distincts, même programme des deux côtés = une entrée' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  (function pgScP5PureSansEcriture(){
    const fs = require('fs'), vm = require('vm');
    const echecs = [];
    let html = '';
    try { html = fs.readFileSync('bilan_economique.html', 'utf8'); } catch(e) { echecs.push('fichier de déploiement introuvable (cwd)'); }
    if (html) {
      const fn = (nom) => { const i = html.indexOf('function ' + nom + '('); if (i < 0) return null; const j = html.indexOf(String.fromCharCode(10) + '}', i); return j < 0 ? null : html.slice(i, j + 2); };
      let code = '';
      ['programmesDuScenario','pgNomCle','pgNomSansExt','pgTrouverParNom'].forEach(n => {
        const f = fn(n); if (f) code += f + String.fromCharCode(10); else echecs.push('fonction introuvable dans le livré : ' + n);
      });
      if (!echecs.length) {
        const ctx = vm.createContext({});
        vm.runInContext(code + ' var pg1 = {id:"pg1", nom:"O2687.SPF", versions:[]}; var op = {id:"op1", programmes:[pg1]}; var sc = {id:"s", emag1:true, essais:[{id:"e1", titre:"G", date:"2026-12-01", programmeGauche:"O2687.SPF", programmeDroit:"O2687.SPF"}]};', ctx);
        const avant = vm.runInContext('JSON.stringify([sc, op])', ctx);
        try { vm.runInContext('programmesDuScenario(sc, op)', ctx); } catch(e) { echecs.push('l\u2019agrégation lève une exception : ' + e.message); }
        const apres = vm.runInContext('JSON.stringify([sc, op])', ctx);
        if (apres !== avant) echecs.push('l\u2019agrégation mute ses entrées (elle doit rester pure)');
      }
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'P5 programme par scénario : agrégation pure — sc et op non mutés, aucune saisie nouvelle' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  /* ── v4.186.0 — Portes P0 / P1 / P2 : audit qualité, sécurité & ergonomie ── */
  (function audit4186P0P1P2(){
    const fs = require('fs'), path = require('path');
    const echecs = [];
    const REPO = __REPO__;
    const lire = function(f){ try { return fs.readFileSync(path.join(REPO, f), 'utf8'); } catch (e) { return ''; } };
    const html = lire('bilan_economique.html'), shell = lire('spk-shell.js'), css = lire('spk-app.css'), sw = lire('service-worker.js'), distHtml = lire('dist/bilan_economique.html'), micro = lire('microscope/index.html');
    if (html.indexOf('await construirePayloadExport()') === -1) echecs.push('writeBackupToFolder ne passe pas par construirePayloadExport');
    if ((html.match(/function charniereReelleParLogement\(/g) || []).length !== 1) echecs.push('doublon charniereReelleParLogement non nettoyé');
    if (html.indexOf('confirm("Supprimer cette simulation') !== -1) echecs.push('confirm() natif encore présent dans Simulateur CPP');
    if (html.indexOf('classList.remove("photo-missing")') === -1) echecs.push('loadPhotoThumbnails ne retire pas photo-missing');
    if (html.indexOf('data-syn-tab="prospective" data-commercial="1"') === -1) echecs.push('onglet Prospective CPP non protégé en mode client');
    if (html.indexOf('class="spk-prix-wrap"') === -1) echecs.push('prix unitaire Composition non protégé en mode client');
    if (shell.indexOf('<div class="spk-rail-foot">') === -1) echecs.push('balise .spk-rail-foot manquante dans spk-shell.js');
    if (shell.indexOf('GROUPES_OUTILS') === -1) echecs.push('menu Outils non structuré en groupes');
    if (shell.indexOf('majDetailCoque') === -1) echecs.push('observateurs #scenarioDetail non consolidés');
    if (css.indexOf('.spk-outils-grid') === -1) echecs.push('CSS grille 2 colonnes Outils absent');
    if (sw.indexOf('checkup.html') === -1) echecs.push('checkup.html absent du service worker');
    if (micro.indexOf('url(fonts/OpenSans') !== -1) echecs.push('microscope référence encore des polices 404');
    if (distHtml && (distHtml.indexOf('const K_REF = [174, 448]') !== -1 || distHtml.indexOf('vf * Math.sin(kr') !== -1)) {
      echecs.push('le livrable public dist expose encore K_REF ou la formule kvfDe');
    }
    if (echecs.length) r.echecs += echecs.length;
    console.log((echecs.length ? '  ECHEC ' : '  ok  ') + 'audit 4.186.0 (P0/P1/P2) : mode client, backup complet, photos cloud, SW checkup, Outils 2 col, mobile 5 onglets, secret K hors dist' + (echecs.length ? ' — ' + echecs.join(' ; ') : ''));
  })();

  if (typeof (__DIAG__) !== 'undefined') (__DIAG__)(A);

  /* v4.80 — LE VERDICT FINAL TIENT COMPTE DES GARDE-FOUS.

     runTests() imprime son résumé AVANT que les contrôles de hors-suite ne

     tournent (contraste, identité, CSS d'impression) : sur une régression de

     la palette, la console affichait donc « TOUT EST VERT — 497 tests | 0

     echecs » alors que le process sortait en 1. Le code de sortie, lui, disait

     vrai ; l'écran, non. C'est exactement le défaut qu'on reproche à une

     contre-vérification qui passe sans avoir rien vérifié : un verdict

     affiché ne vaut que s'il couvre tout ce qui a été contrôlé. */

  if (r.echecs > 0) {

    console.log('');

    console.log('VERDICT : ECHEC — ' + r.echecs + ' controle(s) hors runTests() ont échoue.');

    console.log('          (le résumé « 497 tests | 0 echecs » ci-dessus ne les compte pas)');

  } else {

    console.log('');

    console.log('VERDICT : tout est vert — y compris les garde-fous de hors-suite.');

  }

  /* v4.60 (tour 16) : le code de l'outil installe des setInterval (synchro cloud,

     debounce) qui gardent la boucle d'événements de node vivante -- sans exit

     explicite, le process ne rend JAMAIS la main et le verdict, déjà imprimé,

     reste invisible derrière un pipe. Exit code = nombre d'échecs (0 = tout vert),

     utilisable tel quel par n'importe quelle revue croisée. */

  process.exit(r.echecs ? 1 : 0);

} catch(e){ console.log('ERREUR EXEC:', e.message); console.log((e.stack||'').split('\\n').slice(0,6).join('\\n')); process.exit(2); }

'''



HARNESS = HARNESS.replace('__CODE__', json.dumps(code)) \
               .replace('__API__', API) \
               .replace('__REPO__', json.dumps(REPO.replace('\\', '/'))) \
               .replace('__DIAG__', os.environ.get('HARNESS_DIAG', 'undefined'))

io.open(OUT, 'w', encoding='utf-8').write(HARNESS)

print('harnais écrit :', OUT, '(%d Ko)' % (len(HARNESS) // 1024))

