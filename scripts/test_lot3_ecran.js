/* Tests Lot 3 écran et navigation (03/12/2026, v4.180.0) —
   Vue hiérarchique dense et lisible Reprise / Chantiers / Postes, navigation directe vers chaque niveau.
   Couvre :
   1. Restitution des 3 niveaux (Reprise, Chantiers, Postes) à partir de construireModeleHierarchie().
   2. Critère DV356 (badge « Ancien complété »), incertitudes (« À clarifier » + motif, « À compléter »), suites ouvertes.
   3. Navigation directe : ouvrirHierarchie, naviguerVersNiveauHierarchie, fil d'Ariane, ouvrirPosteDirect (poste/scénario/essai/onglet Programmes).
   4. Parcours atelier direct (poste hors chantier sans créer ni ouvrir de chantier) et filtres rapides (texte, ligne, statut).
   5. Sécurité XSS (échappement strict sur noms, titres, suites, motifs).
   6. Intégration coque (`spk-shell.js`, `spk-app.css`) et monolithe (`#repriseBtn`, `#hierarchiePanel`).
   Lancé seul :  node scripts/test_lot3_ecran.js
   Lancé aussi par build_harness.py (porteLot3Ecran4180).
   Aucune donnée PROD réelle : jeu 100 % synthétique, 0 accès réseau réel. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RACINE = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RACINE, 'bilan_economique.html'), 'utf8');
const shell = fs.readFileSync(path.join(RACINE, 'spk-shell.js'), 'utf8');
const css = fs.readFileSync(path.join(RACINE, 'spk-app.css'), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);

let ok = 0, echecs = 0;
function t(nom, cond, detail) {
  if (cond) { ok++; console.log('  ok  lot3-ecran : ' + nom); }
  else { echecs++; console.log('  ECHEC lot3-ecran : ' + nom + (detail !== undefined ? ' — ' + detail : '')); }
}

function creerContexte() {
  const ls = new Map();
  const noop = () => {};
  const els = new Map();
  const mkEl = (id) => ({
    id: id || '', style: { setProperty: noop, removeProperty: noop }, dataset: {}, value: '', textContent: '', innerHTML: '',
    hidden: false, disabled: false, checked: false,
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop, removeAttribute: noop, getAttribute: () => null,
    addEventListener: noop, removeEventListener: noop,
    appendChild: noop, remove: noop, click: noop, focus: noop, scrollIntoView: noop,
    querySelector: () => mkEl(''), querySelectorAll: () => [], closest: () => null
  });
  const doc = {
    documentElement: { dataset: {}, setAttribute: noop, removeAttribute: noop, getAttribute: () => null, style: { setProperty: noop, removeProperty: noop } },
    body: { dataset: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop, style: { setProperty: noop, removeProperty: noop } },
    head: { appendChild: noop },
    getElementById: (id) => { if (!els.has(id)) els.set(id, mkEl(id)); return els.get(id); },
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (tag) => mkEl(tag),
    addEventListener: noop, removeEventListener: noop, title: ''
  };
  const storage = {
    getItem: k => ls.has(k) ? ls.get(k) : null,
    setItem: (k, v) => ls.set(k, String(v)),
    removeItem: k => ls.delete(k),
    clear: () => ls.clear(),
    key: i => [...ls.keys()][i] ?? null,
    get length() { return ls.size; }
  };
  const ctx = {
    console, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map, Promise,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    setTimeout, clearTimeout, setInterval, clearInterval,
    location: { hostname: 'localhost', protocol: 'http:', href: 'http://localhost/bilan_economique.html', search: '', hash: '' },
    navigator: { userAgent: 'node-test' },
    localStorage: storage, sessionStorage: storage,
    document: doc,
    addEventListener: noop, removeEventListener: noop,
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    getComputedStyle: () => ({ backgroundColor: 'rgb(255,255,255)', getPropertyValue: () => '' }),
    requestAnimationFrame: cb => cb(),
    fetch: () => { throw new Error('fetch interdit dans test_lot3_ecran'); }
  };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const s of scripts) vm.runInContext(s, ctx);
  return { ctx, els };
}

(async function main() {
  /* 1. Présence structurelle dans le monolithe et la coque */
  t('monolithe porte #repriseBtn et #hierarchiePanel',
    html.includes('id="repriseBtn"') && html.includes('id="hierarchiePanel"'));
  t('coque déclare hierarchiePanel dans panelToButton et SURFACES_DU_BOUTON',
    shell.includes('hierarchiePanel: "repriseBtn"') && shell.includes('repriseBtn: ["hierarchiePanel"]'));
  t('coque expose Chantiers et Postes dans le menu Outils',
    shell.includes('ouvrirHierarchie("chantiers")') && shell.includes('ouvrirHierarchie("postes")'));
  t('coque CSS couvre desktop, mobile (max-width: 900px) et Mode Atelier pour #hierarchiePanel',
    css.includes('#hierarchiePanel') && css.includes('html[data-mode="atelier"] #hierarchiePanel'));

  const { ctx, els } = creerContexte();

  /* Jeu de données synthétique réaliste (DV356 + transversal + hors chantier + programmes CN + XSS) */
  const xss = '<img src=x onerror=alert(1)>';
  const jeu = vm.runInContext(`(() => {
    const sc1 = normalizeScenario({
      id: "sc_dv356", name: "LKT640 ébauche", baseline: false, statut: "essai",
      outils: [{ id: "o1", numero: "T521", logements: [{ id: "g1", nom: "Piste", charniere: 500, prixPlaquette: 5, nbAretes: 4 }] }],
      essais: [
        { id: "e_dv356", titre: "Essai DV356 ancien complété", date: "2026-10-12", modifieLe: "2026-12-01T08:00:00Z",
          situation: "termine", resultats: "complets", conclusionTech: "conforme",
          prelevements: [{ piece: 500, valeur: 0.05 }] },
        { id: "e_clarif", titre: "Essai ambigu " + ${JSON.stringify(xss)}, date: "2026-11-28",
          cloture: { date: "2026-11-28", motif: "autre", detail: "arrêt imprévu" } },
        { id: "e_comp", titre: "Essai à dépouiller", date: "2026-12-02", situation: "termine", resultats: "a_completer" }
      ]
    });
    const scBase = normalizeScenario({
      id: "sc_base", name: "Process actuel", baseline: true, statut: "serie",
      outils: [{ id: "o2", numero: "T521", logements: [{ id: "g2", nom: "Piste", charniere: 300, prixPlaquette: 6, nbAretes: 4 }] }],
      essais: []
    });
    const scHors = normalizeScenario({
      id: "sc_hors", name: "Test finition directe", baseline: false, statut: "essai",
      outils: [{ id: "o3", numero: "T543", logements: [{ id: "g3", nom: "Finition", charniere: 400, prixPlaquette: 7, nbAretes: 4 }] }],
      essais: [{ id: "e_cours", titre: "Suivi finition en cours", date: "2026-12-01", situation: "en_cours" }]
    });
    const arbre = [
      { id: "l1", nom: "EMAG 1", references: [
        { id: "r1", nom: "DV356", ops: [
          { id: "op20", nom: "OP20", opCode: "OP20", scenarios: [scBase, sc1], programmes: [{ id: "pg1", nom: "L120_1.SPF", versions: [] }] },
          { id: "op40", nom: "OP40", opCode: "OP40", scenarios: [scHors], programmes: [] }
        ] }
      ] },
      { id: "l2", nom: "EMAG 2", references: [
        { id: "r2", nom: "DV304", ops: [
          { id: "op20b", nom: "OP20", opCode: "OP20", scenarios: [normalizeScenario({ id: "sc_l2", name: "Variante EMAG 2", baseline: true, statut: "serie", outils: [], essais: [] })], programmes: [] }
        ] }
      ] }
    ];
    const pjs = [
      normalizeProjet({
        id: "pj_lkt", nom: "Déploiement LKT640 " + ${JSON.stringify(xss)}, statut: "encours",
        problematique: "Réduire coût piste sur EMAG 1 et EMAG 2", couleur: "#1B5EA6",
        tags: [
          { ligneId: "l1", referenceId: "r1", opId: "op20", scenarioId: "sc_dv356" },
          { ligneId: "l2", referenceId: "r2", opId: "op20b", scenarioId: "sc_l2" }
        ]
      }),
      normalizeProjet({
        id: "pj_clos", nom: "Ancien chantier clos", statut: "cloture",
        tags: [{ ligneId: "l1", referenceId: "r1", opId: "op20", scenarioId: "sc_dv356" }]
      })
    ];
    lignes = arbre;
    projets = pjs;
    derniereVisite = "2026-11-18";
    planReglages = { visites: { "2026-11-18": { suite: "Revoir DV356 avec Matis " + ${JSON.stringify(xss)}, par: "Benjamin" } } };
    backlog = [{ id: "bk1", titre: "Vérifier LIMS OP20", statut: "nouveau", auteur: "Matis" }];
    const modele = construireModeleHierarchie({ lignes: arbre, projets: pjs, backlog, planReglages, derniereVisite });
    return { modele, pidOp20: identifiantPoste("l1", "r1", "op20"), pidOp40: identifiantPoste("l1", "r1", "op40") };
  })()`, ctx);

  /* 2. Rendu Reprise */
  const htmlRep = ctx.hierarchieHTML(jeu.modele, { niveau: 'reprise', filtreReprise: 'tous', recherche: '' });
  t('Reprise affiche les 3 onglets avec aria-selected correct',
    htmlRep.includes('aria-selected="true" class="hi-tab is-active" data-hi-niveau="reprise"') &&
    htmlRep.includes('data-hi-niveau="chantiers"') && htmlRep.includes('data-hi-niveau="postes"'));
  t('Reprise expose le bouton Rechercher (Ctrl+K) transversal',
    htmlRep.includes('id="hiSearchBtn"'));
  t('Reprise signale le critère DV356 (Ancien complété)',
    htmlRep.includes('Ancien complété') && htmlRep.includes('Obs. 2026-10-12'));
  t('Reprise affiche les incertitudes (À clarifier + À compléter) et les suites ouvertes',
    htmlRep.includes('⚠ À clarifier') && htmlRep.includes('Essai à dépouiller') &&
    htmlRep.includes('Revoir DV356 avec Matis') && htmlRep.includes('Vérifier LIMS OP20'));
  t('Reprise échappe strictement le XSS dans titres, chantiers et suites',
    !htmlRep.includes(xss) && htmlRep.includes('&lt;img src=x onerror=alert(1)'));
  t('Reprise liste les postes hors chantier actifs',
    htmlRep.includes('EMAG 1 › DV356 › OP40') && htmlRep.includes('Hors chantier'));

  /* Filtre spécifique Reprise : a_completer */
  const htmlRepComp = ctx.hierarchieHTML(jeu.modele, { niveau: 'reprise', filtreReprise: 'a_completer', recherche: '' });
  t('Reprise filtre a_completer ne montre que les essais à dépouiller',
    htmlRepComp.includes('Essai à dépouiller') && !htmlRepComp.includes('Suivi finition en cours'));

  /* 3. Rendu Chantiers */
  const htmlCh = ctx.hierarchieHTML(jeu.modele, { niveau: 'chantiers', chantierId: 'pj_lkt', filtreChantier: 'actifs', recherche: '' });
  t('Chantiers affiche le badge Transversal (2 lignes) et le filtre Actifs exclut le clos',
    htmlCh.includes('Transversal (2 lignes)') && !htmlCh.includes('Ancien chantier clos'));
  t('Chantiers offre la navigation directe vers le poste, le scénario et l’essai',
    htmlCh.includes('data-hi-go="postes" data-hi-id="' + jeu.pidOp20 + '"') &&
    htmlCh.includes('data-hi-open-sc="sc_dv356"') &&
    htmlCh.includes('data-hi-open-es="e_dv356"'));
  t('Chantiers échappe strictement le XSS',
    !htmlCh.includes(xss));
  t('Chantiers comporte au plus un bouton .primary',
    (htmlCh.match(/class="primary/g) || []).length === 1);

  /* 4. Rendu Postes (parcours atelier direct) */
  const htmlPo = ctx.hierarchieHTML(jeu.modele, { niveau: 'postes', posteId: jeu.pidOp20, filtrePoste: 'tous', recherche: '' });
  t('Postes affiche le bouton Programmes CN quand des programmes existent',
    htmlPo.includes('data-hi-open-tab="programmes"') && htmlPo.includes('Programmes CN (1)'));
  t('Postes comporte exactement un bouton .primary (Ouvrir le poste)',
    (htmlPo.match(/class="primary/g) || []).length === 1 && htmlPo.includes('Ouvrir le poste'));

  const htmlPoHors = ctx.hierarchieHTML(jeu.modele, { niveau: 'postes', posteId: jeu.pidOp40, filtrePoste: 'hors_chantier', recherche: '' });
  t('Postes filtre hors_chantier isole OP40 accessible directement sans chantier',
    htmlPoHors.includes('EMAG 1 › DV356 › OP40') && !htmlPoHors.includes('EMAG 2 › DV304 › OP20'));

  const htmlPoLigne = ctx.hierarchieHTML(jeu.modele, { niveau: 'postes', filtrePoste: 'tous', filtreLigneId: 'l2', recherche: '' });
  t('Postes filtre par ligne ne retient que EMAG 2',
    htmlPoLigne.includes('EMAG 2 › DV304 › OP20') && !htmlPoLigne.includes('EMAG 1 › DV356 › OP40'));

  /* 5. Fil d'Ariane hiérarchique */
  const filCh = ctx.hierarchieContexteFil(jeu.modele, { niveau: 'chantiers', chantierId: 'pj_lkt', posteId: null });
  t('Fil d’Ariane niveau Chantiers sélectionné',
    filCh.length === 3 && filCh[0].niveau === 'reprise' && filCh[1].niveau === 'chantiers' && filCh[2].id === 'pj_lkt');
  const filPo = ctx.hierarchieContexteFil(jeu.modele, { niveau: 'postes', chantierId: 'pj_lkt', posteId: jeu.pidOp20 });
  t('Fil d’Ariane niveau Postes depuis un chantier conserve le chemin complet',
    filPo.length === 4 && filPo[1].id === 'pj_lkt' && filPo[3].id === jeu.pidOp20);

  /* 6. Navigation programmatique : ouvrirHierarchie, naviguerVersNiveauHierarchie, ouvrirPosteDirect */
  const navRes = vm.runInContext(`(() => {
    const avant = JSON.stringify({ lignes, projets });
    let panneauOuvert = null, ferme = 0, allerArgs = null;
    const origOuvrir = ouvrirPanneau, origFermer = fermerPanneaux, origAller = allerVers;
    try {
      ouvrirPanneau = id => { panneauOuvert = id; };
      fermerPanneaux = () => { ferme++; };
      allerVers = (...args) => { allerArgs = args; };

      ouvrirHierarchie("chantiers", "pj_lkt");
      const niv1 = hierarchieEtat.niveau, ch1 = hierarchieEtat.chantierId, pan1 = panneauOuvert;

      naviguerVersNiveauHierarchie("postes", ${JSON.stringify(jeu.pidOp40)});
      const niv2 = hierarchieEtat.niveau, po2 = hierarchieEtat.posteId;

      const okEssai = ouvrirPosteDirect(${JSON.stringify(jeu.pidOp20)}, "sc_dv356", "e_dv356");
      const argsEssai = allerArgs;

      const okDefaut = ouvrirPosteDirect(${JSON.stringify(jeu.pidOp20)});
      const argsDefaut = allerArgs;

      /* Test comportemental : clic sur le bouton data-hi-open-tab="programmes" rendu par renderHierarchie */
      const traceTab = [];
      const origSpkOnglet = window.spkOuvrirOngletFiche;
      const wrap = document.getElementById("hierarchiePanel");
      const origQsa = wrap.querySelectorAll;
      let btnPgAttr = null;
      try {
        allerVers = (...args) => { allerArgs = args; traceTab.push(["allerVers", ...args]); };
        window.spkOuvrirOngletFiche = (id) => { traceTab.push(["spkOuvrirOngletFiche", id]); };
        const fakeBtns = [];
        wrap.querySelectorAll = (sel) => {
          if (sel === "[data-hi-open-poste]") {
            fakeBtns.length = 0;
            const re = /<button\\b([^>]*data-hi-open-poste="([^"]+)"[^>]*)>/g;
            let m;
            while ((m = re.exec(wrap.innerHTML)) !== null) {
              const attrs = m[1];
              const readAttr = (nom) => {
                const am = attrs.match(new RegExp(nom + '="([^"]*)"'));
                return am ? am[1] : null;
              };
              const listeners = {};
              fakeBtns.push({
                getAttribute: readAttr,
                addEventListener: (ev, fn) => { listeners[ev] = fn; },
                _triggerClick: () => { if (listeners.click) listeners.click({ stopPropagation: () => {} }); }
              });
            }
            return fakeBtns;
          }
          return [];
        };
        naviguerVersNiveauHierarchie("postes", ${JSON.stringify(jeu.pidOp20)});
        const btnPg = fakeBtns.find(b => b.getAttribute("data-hi-open-tab") === "programmes");
        btnPgAttr = btnPg ? btnPg.getAttribute("data-hi-open-poste") : null;
        if (btnPg) btnPg._triggerClick();
      } finally {
        window.spkOuvrirOngletFiche = origSpkOnglet;
        wrap.querySelectorAll = origQsa;
        allerVers = (...args) => { allerArgs = args; };
      }

      const okInconnu = ouvrirPosteDirect("poste:inexistant|x|y");
      const apres = JSON.stringify({ lignes, projets });
      return { niv1, ch1, pan1, niv2, po2, okEssai, argsEssai, okDefaut, argsDefaut, btnPgAttr, traceTab, okInconnu, ferme, intact: avant === apres };
    } finally {
      ouvrirPanneau = origOuvrir; fermerPanneaux = origFermer; allerVers = origAller;
    }
  })()`, ctx);

  t('ouvrirHierarchie ouvre #hierarchiePanel directement sur le niveau et chantier demandés',
    navRes.pan1 === 'hierarchiePanel' && navRes.niv1 === 'chantiers' && navRes.ch1 === 'pj_lkt');
  t('naviguerVersNiveauHierarchie bascule directement vers Postes sur le poste ciblé',
    navRes.niv2 === 'postes' && navRes.po2 === jeu.pidOp40);
  t('ouvrirPosteDirect ouvre un essai précis en fermant le panneau',
    navRes.okEssai === true && navRes.ferme >= 1 &&
    JSON.stringify(navRes.argsEssai) === JSON.stringify(['l1', 'r1', 'op20', 'sc_dv356', 'e_dv356', true]));
  t('ouvrirPosteDirect sans scénario choisit la référence (baseline) du poste',
    navRes.okDefaut === true &&
    JSON.stringify(navRes.argsDefaut) === JSON.stringify(['l1', 'r1', 'op20', 'sc_base', null, false]));
  t('clic sur data-hi-open-tab="programmes" ouvre le bon poste puis appelle spkOuvrirOngletFiche("programmes")',
    navRes.btnPgAttr === jeu.pidOp20 &&
    navRes.traceTab.length === 2 &&
    JSON.stringify(navRes.traceTab[0]) === JSON.stringify(['allerVers', 'l1', 'r1', 'op20', 'sc_base', null, false]) &&
    JSON.stringify(navRes.traceTab[1]) === JSON.stringify(['spkOuvrirOngletFiche', 'programmes']),
    JSON.stringify(navRes.traceTab));
  t('ouvrirPosteDirect sur poste inconnu renvoie false sans erreur',
    navRes.okInconnu === false);
  t('toute la navigation hiérarchique laisse les données métier intactes (0 mutation)',
    navRes.intact === true);

  /* 7. Protections complémentaires & non-régression croisée Lots 0–2 (recette Lot 3) */
  const protectRes = await vm.runInContext(`(async () => {
    const origOuvrir = ouvrirPanneau, origFermer = fermerPanneaux, origRech = ouvrirRecherche, origRender = render;
    const origLectureSeule = lectureSeule;
    let rechAppelee = 0, renderAppele = 0, fermeAppele = 0;
    try {
      ouvrirPanneau = () => {};
      fermerPanneaux = () => { fermeAppele++; };
      ouvrirRecherche = () => { rechAppelee++; };
      render = () => { renderAppele++; };

      /* 7a. Ouvrir directement un chantier clos réinitialise le filtre pour l'afficher */
      hierarchieEtat.filtreChantier = "actifs";
      ouvrirHierarchie("chantiers", "pj_clos");
      const htmlClos = document.getElementById("hierarchiePanel").innerHTML;
      const closVisible = hierarchieEtat.filtreChantier === "tous" && htmlClos.includes("Ancien chantier clos");

      /* 7b. Ouvrir directement un poste alors qu'une autre ligne est filtrée réinitialise filtreLigneId */
      hierarchieEtat.filtreLigneId = "l2";
      ouvrirHierarchie("postes", ${JSON.stringify(jeu.pidOp40)});
      const htmlPoDirect = document.getElementById("hierarchiePanel").innerHTML;
      const posteDirectVisible = hierarchieEtat.filtreLigneId === "" && htmlPoDirect.includes("EMAG 1 › DV356 › OP40");

      /* 7c. Mode consultation (lectureSeule = true) masque les actions d'édition mais garde la consultation */
      lectureSeule = true;
      const htmlChLock = hierarchieHTML(construireModeleHierarchie(), { niveau: "chantiers", chantierId: "pj_lkt", filtreChantier: "tous" });
      const lockOk = !htmlChLock.includes("hiNewChantierBtn") && !htmlChLock.includes("data-hi-edit-chantier") && htmlChLock.includes("data-hi-filter-chantier");
      lectureSeule = origLectureSeule;

      /* 7d. Pont DOM #hiSearchBtn -> ouvrirRecherche (non-régression Lot 2) */
      const btnSearch = document.getElementById("hiSearchBtn");
      const listenersSearch = {};
      const origAdd = btnSearch.addEventListener;
      btnSearch.addEventListener = (ev, fn) => { listenersSearch[ev] = fn; };
      renderHierarchie();
      if (listenersSearch.click) listenersSearch.click();
      btnSearch.addEventListener = origAdd;

      /* 7e. Non-régression Lot 2 : index recherche retrouve les mêmes postes/essais que Lot 3 */
      const idx = construireIndexRecherche(lignes, projets);
      const hitsDv356 = filtrerIndexRecherche(idx, "DV356");
      const hitT521 = filtrerIndexRecherche(idx, "T521");
      const lot2Coherent = hitsDv356.some(h => h.type === "Essai" && (h.label || "").includes("DV356")) &&
        hitT521.some(h => h.type === "Outil" && (h.label || "").includes("T521"));

      /* 7f. Non-régression Lot 1 : la charnière cible du scénario n'est jamais réécrite et l'essai à compléter reste séparé */
      const mLot1 = construireModeleHierarchie();
      const lot1Coherent = lignes[0].references[0].ops[0].scenarios[1].outils[0].logements[0].charniere === 500 &&
        mLot1.compteurs.essaisACompleter === 1 && mLot1.compteurs.essaisAClarifier === 1;

      /* 7g. Non-régression Lot 0 : export payload conserve lignes + 12 clés partagées + reconstruction hiérarchie identique */
      const origSync = syncActiveOp;
      let payload;
      try {
        syncActiveOp = () => {};
        payload = await construirePayloadExport();
      } finally {
        syncActiveOp = origSync;
      }
      const mApresExport = construireModeleHierarchie({
        lignes: JSON.parse(JSON.stringify(payload.lignes)),
        projets: JSON.parse(JSON.stringify(payload.projets)),
        backlog: JSON.parse(JSON.stringify(payload.backlog || [])),
        planReglages: JSON.parse(JSON.stringify(payload.planReglages || {})),
        derniereVisite: payload.derniereVisite || ""
      });
      const lot0Coherent = JSON.stringify(mLot1.compteurs) === JSON.stringify(mApresExport.compteurs) &&
        verifierInvariantsHierarchie(mApresExport).ok === true;

      return { closVisible, posteDirectVisible, lockOk, rechAppelee, lot2Coherent, lot1Coherent, lot0Coherent,
        c1: mLot1.compteurs, c2: mApresExport.compteurs };
    } finally {
      lectureSeule = origLectureSeule;
      ouvrirPanneau = origOuvrir; fermerPanneaux = origFermer; ouvrirRecherche = origRech; render = origRender;
    }
  })()`, ctx);

  t('ouvrirHierarchie("chantiers", clos) réinitialise le filtre pour afficher le chantier ciblé',
    protectRes.closVisible === true);
  t('ouvrirHierarchie("postes", cible) réinitialise filtreLigneId pour afficher le poste ciblé',
    protectRes.posteDirectVisible === true);
  t('mode consultation (lectureSeule) masque + Chantier et Fiche chantier mais garde la navigation',
    protectRes.lockOk === true);
  t('pont DOM #hiSearchBtn appelle ouvrirRecherche (recherche transversale Lot 2)',
    protectRes.rechAppelee === 1);
  t('non-régression Lot 2 : l’index recherche retrouve DV356 et T521 de façon cohérente avec Lot 3',
    protectRes.lot2Coherent === true);
  t('non-régression Lot 1 : charnière cible intacte (500) et statuts à compléter / à clarifier préservés',
    protectRes.lot1Coherent === true);
  t('non-régression Lot 0 : payload export conserve 100 % des compteurs et invariants hiérarchie',
    protectRes.lot0Coherent === true);

  console.log('\n' + (echecs === 0 ? 'ok' : 'ECHEC') + '  lot3-ecran : ' + ok + ' tests passés | ' + echecs + ' échec(s)');
  process.exit(echecs === 0 ? 0 : 1);
})();
