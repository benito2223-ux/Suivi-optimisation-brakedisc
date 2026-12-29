/* Tests Lot 5 (08/12/2026) — Navigation simplifiée, bilans techniques & économiques
   cohérents et fonctionnement hors ligne.
   Couvre :
   1. Reconnaissance d'un résultat technique (essais conformes / gain de temps de coupe pur)
      MÊME SANS PRIX renseigné (l'économie accompagne sans conditionner).
   2. Cohérence bilan technique + économique quand les prix sont renseignés, avec
      conservation de la référence historique distincte du montage courant.
   3. Fin du 5x comme preuve universelle : verdict expose les essais documentés et conformes.
   4. Bilan global cohérent en tête de Synthèse (compteurs déploiement partiel/complet,
      essais, accès direct Reprise / Chantiers / Postes, bandeau hors-ligne).
   5. Navigation directe depuis Reprise vers Synthèse & bilans + indicateur hors-ligne.
   6. Service worker : CACHE bumpé et liste SHELL couvrant la coque hors ligne.
   Lancé seul :  node scripts/test_lot5_navigation_bilans.js
   Lancé aussi par build_harness.py (porteLot54182).
   Jeu 100 % synthétique, 0 accès réseau réel. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RACINE = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RACINE, 'bilan_economique.html'), 'utf8');
const sw = fs.readFileSync(path.join(RACINE, 'service-worker.js'), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);

let ok = 0, echecs = 0;
function t(nom, cond, detail) {
  if (cond) { ok++; console.log('  ok  lot5 : ' + nom); }
  else { echecs++; console.log('  ECHEC lot5 : ' + nom + (detail !== undefined ? ' — ' + detail : '')); }
}

function creerContexte(online) {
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
    querySelector: () => null, querySelectorAll: () => [],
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
    console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval: noop,
    Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, TypeError,
    Map, Set, Promise, Symbol, parseInt, parseFloat, isNaN, isFinite,
    encodeURIComponent, decodeURIComponent, btoa: s => Buffer.from(s, 'binary').toString('base64'),
    atob: s => Buffer.from(s, 'base64').toString('binary'),
    URL, URLSearchParams,
    document: doc,
    localStorage: storage, sessionStorage: storage,
    location: { hostname: 'suivi-optimisation-projet.surge.sh', protocol: 'https:', href: 'https://suivi-optimisation-projet.surge.sh/bilan_economique.html', hash: '', search: '', pathname: '/bilan_economique.html' },
    navigator: { userAgent: 'node-test', onLine: online },
    history: { replaceState: noop, pushState: noop },
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    ResizeObserver: function () { this.observe = noop; this.disconnect = noop; },
    MutationObserver: function () { this.observe = noop; this.disconnect = noop; },
    requestAnimationFrame: cb => cb(),
    addEventListener: noop, removeEventListener: noop,
    getComputedStyle: () => ({ backgroundColor: 'rgb(255,255,255)', fontSize: '14px' }),
    scrollTo: noop, confirm: () => true, alert: noop,
    fetch: () => Promise.reject(new Error('offline-test'))
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const s of scripts) {
    if (s.includes('TOOL_VERSION') || s.includes('function syDecouper')) {
      vm.runInContext(s, ctx);
    }
  }
  return ctx;
}

const ctx = creerContexte(false);

/* 1. Résultat technique reconnu SANS PRIX (gain de temps de coupe pur + essai conforme) */
const resSansPrix = vm.runInContext(`
  const opSansPrix = normalizeOp({
    id: 'o_op20', nom: 'OP20 Ébauche', ordre: 20,
    scenarios: [
      {
        id: 'sc_base', name: 'Base Vc800', baseline: true, statut: 'serie',
        outils: [{ id: 't1', numero: 'T521', logements: [{ id: 'g1', nom: 'Piste', nuance: 'SL506', tempsCoupe: 14.0, tempsDeplacement: 0 }] }],
        essais: []
      },
      {
        id: 'sc_rapide', name: 'Test Vc1500 sans prix', baseline: false, statut: 'essai',
        outils: [{ id: 't2', numero: 'T521', logements: [{ id: 'g2', nom: 'Piste', nuance: 'SL506', charniere: 50, tempsCoupe: 8.3, tempsDeplacement: 0 }] }],
        essais: [
          { id: 'e1', titre: 'Essai Vc1500', date: '2026-12-01', situation: 'termine', resultats: 'complets', conclusionTech: 'conforme',
            params: { logements: [{ outilId: 't2', logementId: 'g2', outilNumero: 'T521', logementNom: 'Piste', charniere: 50 }] },
            prelevements: [{ piece: 50, batt: 0.03, logementId: 'g2' }] }
        ]
      }
    ]
  });
  lignes = [normalizeLigne({ id: 'l1', nom: 'EMAG 1', references: [{ id: 'r1', nom: 'DV304', productionAnnuelle: 100000, ops: [opSansPrix] }] })];
  activeLigneId = 'l1'; activeReferenceId = 'r1'; activeOpId = 'o_op20';
  data = opSansPrix.scenarios;
  const b = bilanTechniqueEtEconomique(opSansPrix.scenarios[1], { op: opSansPrix, base: opSansPrix.scenarios[0] });
  const v = verdictHTML(opSansPrix.scenarios[1]);
  ({ b, v });
`, ctx);

t('résultat technique reconnu (positif) sans aucun prix renseigné',
  resSansPrix.b.technique.resultat === 'positif' && resSansPrix.b.economique.disponible === false,
  JSON.stringify(resSansPrix.b.technique));
t('gain de temps de coupe pur calculé (-5,7 s/pièce)',
  Math.abs((resSansPrix.b.technique.gainTempsCoupeSec || 0) - 5.7) < 0.05,
  String(resSansPrix.b.technique.gainTempsCoupeSec));
t('verdictHTML affiche le gain de coupe pure et chiffrage économique optionnel (ne bloque plus sur le prix)',
  resSansPrix.v.includes('5,7') && resSansPrix.v.includes('coupe pure') && resSansPrix.v.includes('chiffrage économique optionnel'),
  resSansPrix.v);
t('verdictHTML ne présente plus le 5x comme preuve obligatoire uniforme',
  !resSansPrix.v.includes('validation en cours (1/5)') && resSansPrix.v.includes('documenté'));

/* 2. Bilan technique + économique cohérent AVEC PRIX */
const resAvecPrix = vm.runInContext(`(() => {
  const scBase = normalizeScenario({
    id: 'sc_b', name: 'Réf. actuelle', baseline: true, statut: 'serie',
    outils: [{ id: 'tb', numero: 'T521', logements: [{ id: 'gb', nom: 'Piste', nuance: 'SL500', prix: 12, aretes: 8, charniere: 60 }] }]
  });
  const scOpt = normalizeScenario({
    id: 'sc_o', name: 'Optimisation SL506', baseline: false, statut: 'essai', validationThreshold: 5,
    outils: [{ id: 'to', numero: 'T521', logements: [{ id: 'go', nom: 'Piste', nuance: 'SL506', prix: 12, aretes: 8, charniere: 120 }] }],
    essais: [
      { id: 'eo1', titre: 'Essai 1', date: '2026-12-01', situation: 'termine', resultats: 'complets', conclusionTech: 'conforme',
        params: { logements: [{ outilId: 'to', logementId: 'go', outilNumero: 'T521', logementNom: 'Piste', charniere: 120 }] },
        prelevements: [{ piece: 120, batt: 0.04, logementId: 'go' }] }
    ]
  });
  data = [scBase, scOpt];
  const b = bilanTechniqueEtEconomique(scOpt, { base: scBase });
  const v = verdictHTML(scOpt);
  return { b, v };
})()`, ctx);

t('volet économique disponible et cohérent (-50 % coût/pièce)',
  resAvecPrix.b.economique.disponible === true && Math.abs(resAvecPrix.b.economique.deltaCoutPct + 50) < 0.2,
  JSON.stringify(resAvecPrix.b.economique));
t('verdictHTML avec prix mentionne les essais conformes documentés sans imposer validation en cours (1/5)',
  resAvecPrix.v.includes('50,0 %') && resAvecPrix.v.includes('documenté') && !resAvecPrix.v.includes('validation en cours (1/5)'));

/* 3. Bilan global cohérent en Synthèse + accès directs + hors ligne */
const synH = vm.runInContext(`
  confirmerMontageLogement(lignes[0].references[0].ops[0], { outilNumero: 'T521', logementNom: 'Piste', statut: 'deploye' });
  const bGlob = bilanGlobalCoherentHTML();
  const hiH = hierarchieHTML(construireModeleHierarchie(), { niveau: 'reprise' });
  ({ bGlob, hiH });
`, ctx);

t('bilanGlobalCoherentHTML affiche postes, logements déployés, essais et boutons Reprise/Chantiers/Postes',
  synH.bGlob.includes('Bilan technique') && synH.bGlob.includes('1/1 logement') && synH.bGlob.includes('data-syn-hi="reprise"') && synH.bGlob.includes('data-syn-hi="chantiers"') && synH.bGlob.includes('data-syn-hi="postes"'));
t('bilanGlobalCoherentHTML signale le mode hors ligne lorsque navigator.onLine === false',
  synH.bGlob.includes('Hors ligne'));
t('hierarchieHTML propose le pont direct Synthèse & bilans et l indicateur hors ligne',
  synH.hiH.includes('id="hiSyntheseBtn"') && synH.hiH.includes('Hors ligne'));

/* 4. Service Worker : cache bumpé + coque complète pour hors-ligne */
t('service-worker.js a un CACHE bumpé v11 et cache HTML + checkup + spk-app.css + spk-shell.js',
  /const CACHE\s*=\s*"spk-suivi-shell-v11-audit"/.test(sw) && sw.includes('./bilan_economique.html') && sw.includes('./checkup.html') && sw.includes('./spk-app.css') && sw.includes('./spk-shell.js'));

/* 5. Confidentialité SPK & TOOL_VERSION */
t('TOOL_VERSION est 4.187.0 et NOUVEAUTES porte 4.187.0, 4.186.0 et 4.185.0',
  vm.runInContext(`TOOL_VERSION === '4.187.0' && NOUVEAUTES.some(n => n.version === '4.187.0') && NOUVEAUTES.some(n => n.version === '4.186.0') && NOUVEAUTES.some(n => n.version === '4.185.0')`, ctx));

console.log('\nlot5 : ' + ok + ' vérifications passées, ' + echecs + ' échec(s)');
process.exit(echecs ? 1 : 0);
