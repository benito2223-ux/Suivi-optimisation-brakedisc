/* Tests Lot 4 (08/12/2026) — Chantiers, montages par logement & suggestions.
   Couvre :
   1. Support sur les projets existants (aucune structure parallèle, compatibilité format 7).
   2. Cas LKT640 partiellement déployé : 1 logement déployé / 1 en référence historique,
      sans duplication des essais ni effacement de la comparaison historique.
   3. Un prix inférieur ou un statut ancien ne confirme jamais automatiquement un montage.
   4. Suggestions de rattachement automatiques = suggestions uniquement (outil, nuance,
      MABEC, mot-clé), rattachement idempotent et mise de côté (ignorer).
   5. Décision industrielle explicite et exigences applicables (hors 5x universel).
   6. Aller-retour complet (export / import Remplacer & Fusionner / syDecouper → syAssembler).
   7. Rendu HTML Chantiers & Postes (et masquage en mode lecture seule).
   Lancé seul :  node scripts/test_lot4_chantiers.js
   Lancé aussi par build_harness.py (porteLot44181).
   Jeu 100 % synthétique, 0 accès réseau réel. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RACINE = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RACINE, 'bilan_economique.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);

let ok = 0, echecs = 0;
function t(nom, cond, detail) {
  if (cond) { ok++; console.log('  ok  lot4 : ' + nom); }
  else { echecs++; console.log('  ECHEC lot4 : ' + nom + (detail !== undefined ? ' — ' + detail : '')); }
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
    navigator: { userAgent: 'node-test', onLine: false },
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

const ctx = creerContexte();

/* Jeu de données synthétique centré sur LKT640 (partiellement déployé) + suggestion transversale */
const arbreTest = vm.runInContext(`
  const l1 = {
    id: 'l_emag1', nom: 'EMAG 1',
    references: [{
      id: 'r_lkt640', nom: 'LKT640', productionAnnuelle: 120000,
      ops: [{
        id: 'o_op20', nom: 'OP20 Ébauche', ordre: 20,
        scenarios: [
          {
            id: 'sc_ref', name: 'Référence historique', baseline: true, statut: 'serie',
            outils: [{
              id: 't521', numero: 'T521',
              logements: [
                { id: 'lg_piste', nom: 'Piste', nuance: 'SL500', ref: 'SNMX1204', codeArticle: 'MAB-1001', prix: 12, aretes: 8, charniere: 80 },
                { id: 'lg_bol', nom: 'Bol', nuance: 'SL500', ref: 'CNMX1204', codeArticle: 'MAB-1002', prix: 11, aretes: 4, charniere: 60 }
              ]
            }],
            essais: [
              { id: 'e_ref1', titre: 'Suivi référence', date: '2026-10-10', situation: 'termine', resultats: 'complets', prelevements: [{ piece: 80, batt: 0.04, logementId: 'lg_piste' }] }
            ]
          },
          {
            id: 'sc_spk', name: 'Essai SL506 ébauche', baseline: false, statut: 'essai',
            outils: [{
              id: 't521_b', numero: 'T521',
              logements: [
                { id: 'lg_piste_b', nom: 'Piste', nuance: 'SL506', ref: 'SNMX1204', codeArticle: 'MAB-2001', prix: 9, aretes: 8, charniere: 120 },
                { id: 'lg_bol_b', nom: 'Bol', nuance: 'SL506', ref: 'CNMX1204', codeArticle: 'MAB-2002', prix: 8, aretes: 4, charniere: 90 }
              ]
            }],
            essais: [
              { id: 'e_spk1', titre: 'Essai 1 SL506 Piste', date: '2026-11-20', situation: 'termine', resultats: 'complets', conclusionTech: 'conforme', prelevements: [{ piece: 120, batt: 0.03, logementId: 'lg_piste_b' }] }
            ]
          }
        ]
      }]
    }]
  };
  const l2 = {
    id: 'l_emag2', nom: 'EMAG 2',
    references: [{
      id: 'r_dv356', nom: 'DV356', productionAnnuelle: 90000,
      ops: [{
        id: 'o_op20_2', nom: 'OP20 Ébauche', ordre: 20,
        scenarios: [{
          id: 'sc_dv_spk', name: 'Test SL506 sur DV356', baseline: false, statut: 'essai',
          outils: [{
            id: 't521_2', numero: 'T521',
            logements: [{ id: 'lg_piste_2', nom: 'Piste', nuance: 'SL506', ref: 'SNMX1204', codeArticle: 'MAB-2001', prix: 9, aretes: 8, charniere: 120 }]
          }],
          essais: []
        }]
      }]
    }]
  };
  const arbre = [normalizeLigne(l1), normalizeLigne(l2)];
  const pjLkt = normalizeProjet({
    id: 'pj_lkt640', nom: 'Chantier LKT640 ébauche SL506', problematique: 'Déploiement progressif SL506 sur LKT640',
    statut: 'encours',
    tags: [{ ligneId: 'l_emag1', referenceId: 'r_lkt640', opId: 'o_op20', scenarioId: 'sc_spk' }],
    exigences: [{ id: 'ex1', libelle: '2 essais conformes sur 2 équipes', origine: 'Accord méthode Matis', statut: 'ouverte' }]
  });
  ({ arbre, pjLkt });
`, ctx);

/* 1. Un prix inférieur ne confirme JAMAIS automatiquement le déploiement */
const mgInitial = vm.runInContext(`resoudreMontagePoste(arbre[0].references[0].ops[0])`, ctx);
t('prix inférieur seul ne confirme pas le montage (non_confirme)', mgInitial.etatDeploiement === 'non_confirme' && mgInitial.compteurs.deployes === 0 && mgInitial.compteurs.total === 2, JSON.stringify(mgInitial.compteurs));
t('référence historique suit ★ par défaut tant que non figée', mgInitial.referenceHistoriqueId === 'sc_ref' && mgInitial.referenceHistoriqueExplicite === false);

/* 2. Figer la référence historique + déployer uniquement Piste (cas LKT640 partiellement déployé) */
const mgPartiel = vm.runInContext(`
  const op = arbre[0].references[0].ops[0];
  figerReferenceHistorique(op, 'sc_ref');
  confirmerMontageLogement(op, {
    outilNumero: 'T521', logementNom: 'Piste', statut: 'deploye',
    scenarioId: 'sc_spk', nuance: 'SL506', mabec: 'MAB-2001',
    dateObservation: '2026-12-01', dateConfirmation: '2026-12-02', confirmePar: 'Matis'
  });
  confirmerMontageLogement(op, {
    outilNumero: 'T521', logementNom: 'Bol', statut: 'reference',
    scenarioId: 'sc_ref', nuance: 'SL500', mabec: 'MAB-1002',
    dateObservation: '2026-12-01', dateConfirmation: '2026-12-02', confirmePar: 'Matis'
  });
  resoudreMontagePoste(op);
`, ctx);

t('LKT640 partiellement déployé détecté (etat = partiel, 1/2)', mgPartiel.etatDeploiement === 'partiel' && mgPartiel.compteurs.deployes === 1 && mgPartiel.compteurs.reference === 1 && mgPartiel.compteurs.total === 2, JSON.stringify(mgPartiel.compteurs));
t('référence historique figée reste distincte du montage courant', mgPartiel.referenceHistoriqueExplicite === true && mgPartiel.referenceHistoriqueId === 'sc_ref' && mgPartiel.distinctionHistoriqueCourant === true);
t('aucune duplication des essais lors de la confirmation par logement', vm.runInContext(`arbre[0].references[0].ops[0].scenarios.reduce((a, s) => a + (s.essais||[]).length, 0)`, ctx) === 2);

/* 3. Agrégation au chantier (0 double comptage) */
const depChantier = vm.runInContext(`resoudreDeploiementChantier(pjLkt, { lignes: arbre, projets: [pjLkt] })`, ctx);
t('déploiement chantier agrège LKT640 comme partiel (1/2)', depChantier.etat === 'partiel' && depChantier.compteurs.deployes === 1 && depChantier.compteurs.total === 2);

/* 4. Suggestions de rattachement automatiques = suggestions uniquement */
const suggs = vm.runInContext(`suggererRattachementsChantier(pjLkt, { lignes: arbre, projets: [pjLkt] })`, ctx);
const sgDv = suggs.find(s => s.tag.scenarioId === 'sc_dv_spk');
t('suggestion transversale proposée sur EMAG 2 / DV356 (MABEC + outil + nuance)', !!sgDv && sgDv.type === 'suggestion' && sgDv.confirme === false && sgDv.raisons.length >= 2, JSON.stringify(sgDv));
t('avertissement explicite sur chaque suggestion', !!sgDv && /Suggestion uniquement/i.test(sgDv.avertissement));

/* Ignorer puis rattacher */
const apresIgnore = vm.runInContext(`
  ignorerSuggestionChantier('pj_lkt640', '${sgDv ? sgDv.scenarioKey : ''}', [pjLkt]);
  suggererRattachementsChantier(pjLkt, { lignes: arbre, projets: [pjLkt] });
`, ctx);
t('ignorer une suggestion la retire des propositions', !apresIgnore.some(s => s.tag.scenarioId === 'sc_dv_spk'));

const apresRattach = vm.runInContext(`
  const r1 = rattacherScenarioAuChantier('pj_lkt640', { ligneId:'l_emag2', referenceId:'r_dv356', opId:'o_op20_2', scenarioId:'sc_dv_spk' }, [pjLkt]);
  const r2 = rattacherScenarioAuChantier('pj_lkt640', { ligneId:'l_emag2', referenceId:'r_dv356', opId:'o_op20_2', scenarioId:'sc_dv_spk' }, [pjLkt]);
  ({ r1, r2, nbTags: pjLkt.tags.length });
`, ctx);
t('rattachement explicite idempotent sans doublon de tag', apresRattach.r1 === true && apresRattach.r2 === false && apresRattach.nbTags === 2);

/* 5. Décision industrielle explicite (hors 5x universel) */
const dec = vm.runInContext(`
  definirDecisionIndustrielleChantier('pj_lkt640', { statut: 'valide_partiel', reserves: 'Piste en série, Bol reste en référence SL500', auteur: 'Benjamin' }, [pjLkt]);
`, ctx);
t('décision industrielle explicite enregistrée avec réserves', dec && dec.statut === 'valide_partiel' && /Piste en série/.test(dec.reserves));

/* 6. Aller-retour synchro syDecouper → syAssembler + fusionnerLignes */
const roundTrip = vm.runInContext(`
  const dec = syDecouper({ lignes: arbre, projets: [pjLkt] });
  const m = {};
  Object.keys(dec.shards).forEach(k => { m[k] = dec.shards[k].body; });
  const ass = syAssembler(m);
  const opAss = ass.lignes[0].references[0].ops[0];
  const pjAss = ass.projets[0];
  ({
    refHist: opAss.referenceHistoriqueId,
    nbLogMontage: opAss.montageCourant && opAss.montageCourant.logements.length,
    decStatut: pjAss.decisionIndustrielle && pjAss.decisionIndustrielle.statut,
    nbExig: pjAss.exigences && pjAss.exigences.length
  });
`, ctx);
t('aller-retour syDecouper → syAssembler conserve montageCourant, referenceHistoriqueId, décision et exigences',
  roundTrip.refHist === 'sc_ref' && roundTrip.nbLogMontage === 2 && roundTrip.decStatut === 'valide_partiel' && roundTrip.nbExig === 1,
  JSON.stringify(roundTrip));

const fusionRes = vm.runInContext(`
  const loc = [normalizeLigne(JSON.parse(JSON.stringify(arbre[0])))];
  delete loc[0].references[0].ops[0].referenceHistoriqueId;
  loc[0].references[0].ops[0].montageCourant.logements = [loc[0].references[0].ops[0].montageCourant.logements[0]];
  const ent = [normalizeLigne(JSON.parse(JSON.stringify(arbre[0])))];
  fusionnerLignes(loc, ent);
  const opF = loc[0].references[0].ops[0];
  ({ refHist: opF.referenceHistoriqueId, nbLog: opF.montageCourant.logements.length });
`, ctx);
t('fusionnerLignes conserve referenceHistoriqueId et fusionne montageCourant par logement',
  fusionRes.refHist === 'sc_ref' && fusionRes.nbLog === 2, JSON.stringify(fusionRes));

/* 7. Rendu HTML Chantiers & Postes + protection lecture seule */
const rendus = vm.runInContext(`
  lignes = arbre;
  projets = [pjLkt];
  lectureSeule = false;
  const mod = construireModeleHierarchie({ lignes: arbre, projets: [pjLkt] });
  const hCh = hierarchieChantiersHTML(mod, { niveau: 'chantiers', chantierId: 'pj_lkt640', filtreChantier: 'tous' });
  const hPo = hierarchiePostesHTML(mod, { niveau: 'postes', posteId: identifiantPoste('l_emag1', 'r_lkt640', 'o_op20'), filtrePoste: 'tous' });
  lectureSeule = true;
  const hPoRo = hierarchiePostesHTML(mod, { niveau: 'postes', posteId: identifiantPoste('l_emag1', 'r_lkt640', 'o_op20'), filtrePoste: 'tous' });
  lectureSeule = false;
  ({ hCh, hPo, hPoRo });
`, ctx);

t('rendu Chantiers affiche déploiement partiel, décision industrielle et exigences',
  rendus.hCh.includes('Déploiement partiel') && rendus.hCh.includes('Décision industrielle') && rendus.hCh.includes('Accord méthode Matis'));
t('rendu Postes affiche Montage courant, référence historique figée et sélecteurs de logement',
  rendus.hPo.includes('Montage courant') && rendus.hPo.includes('Comparaison historique figée') && rendus.hPo.includes('data-hi-log-statut'));
t('mode lecture seule masque les sélecteurs d édition de montage et référence historique',
  !rendus.hPoRo.includes('data-hi-log-statut') && !rendus.hPoRo.includes('data-hi-ref-hist'));

console.log('\nlot4 : ' + ok + ' vérifications passées, ' + echecs + ' échec(s)');
process.exit(echecs ? 1 : 0);
