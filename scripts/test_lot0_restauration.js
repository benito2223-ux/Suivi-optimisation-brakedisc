/* Tests Lot 0 (02/12/2026) — Export/restauration complets, répétabilité après redémarrage à froid
   et isolement DEV du bucket Storage `photos`.
   Lancé seul :  node scripts/test_lot0_restauration.js
   Lancé aussi par build_harness.py.
   Aucune donnée PROD réelle : jeu 100 % synthétique, 0 accès réseau réel. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RACINE = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RACINE, 'bilan_economique.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);

let ok = 0, echecs = 0;
function t(nom, cond, detail) {
  if (cond) { ok++; console.log('  ok  lot0 : ' + nom); }
  else { echecs++; console.log('  ECHEC lot0 : ' + nom + (detail ? ' — ' + detail : '')); }
}

/* Mock IndexedDB en mémoire, fidèle aux appels de spk_pj et spk_photos_cloud */
function creerIndexedDBMock() {
  const bases = new Map();
  function ouvrir(nom) {
    const req = { result: null, onupgradeneeded: null, onsuccess: null, onerror: null };
    setTimeout(() => {
      let stores = bases.get(nom);
      const isNew = !stores;
      if (!stores) { stores = new Map(); bases.set(nom, stores); }
      const db = {
        createObjectStore(sName) { if (!stores.has(sName)) stores.set(sName, new Map()); },
        transaction(sName) {
          if (!stores.has(sName)) stores.set(sName, new Map());
          const map = stores.get(sName);
          const tx = {
            oncomplete: null, onerror: null, onabort: null,
            objectStore() {
              return {
                put(val, key) {
                  map.set(key, val);
                  setTimeout(() => { if (tx.oncomplete) tx.oncomplete(); }, 0);
                },
                delete(key) {
                  map.delete(key);
                  setTimeout(() => { if (tx.oncomplete) tx.oncomplete(); }, 0);
                },
                get(key) {
                  const rq = { result: map.has(key) ? map.get(key) : undefined, onsuccess: null, onerror: null };
                  setTimeout(() => { if (rq.onsuccess) rq.onsuccess(); }, 0);
                  return rq;
                }
              };
            }
          };
          return tx;
        }
      };
      req.result = db;
      if (isNew && req.onupgradeneeded) req.onupgradeneeded();
      if (req.onsuccess) req.onsuccess();
    }, 0);
    return req;
  }
  return {
    api: { open: ouvrir },
    vider() { bases.clear(); },
    taille(dbName, storeName) {
      const s = bases.get(dbName);
      if (!s || !s.has(storeName)) return 0;
      return s.get(storeName).size;
    }
  };
}

function creerContexte(hostname) {
  const ls = new Map();
  const idb = creerIndexedDBMock();
  const fetchCalls = [];
  const noop = () => {};
  function fakeEl(id) {
    return {
      id: id || '', innerHTML: '', textContent: '', value: '', checked: false, hidden: false,
      style: { setProperty: noop, removeProperty: noop }, dataset: {}, children: [], className: '',
      classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
      addEventListener: noop, removeEventListener: noop,
      querySelector: () => fakeEl(), querySelectorAll: () => [],
      getAttribute: () => null, setAttribute: noop, removeAttribute: noop,
      appendChild: noop, removeChild: noop, insertAdjacentHTML: noop,
      focus: noop, select: noop, click: noop, closest: () => null,
      getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 })
    };
  }
  const els = new Map();
  const document = {
    getElementById: id => { if (!els.has(id)) els.set(id, fakeEl(id)); return els.get(id); },
    querySelector: () => fakeEl(), querySelectorAll: () => [],
    createElement: tag => fakeEl(tag),
    addEventListener: noop, removeEventListener: noop,
    body: fakeEl('body'), documentElement: fakeEl('html'),
    activeElement: null, visibilityState: 'visible', hidden: false
  };
  const ctx = {
    document, console: { log: noop, warn: noop, error: noop },
    localStorage: {
      getItem: k => (ls.has(k) ? ls.get(k) : null),
      setItem: (k, v) => ls.set(k, String(v)),
      removeItem: k => ls.delete(k),
      clear: () => ls.clear()
    },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    indexedDB: idb.api,
    navigator: { onLine: true, userAgent: 'node' },
    location: { hostname: hostname || 'suivi-optimisation-projet.surge.sh', protocol: 'https:', hash: '', href: 'https://' + (hostname || 'suivi-optimisation-projet.surge.sh') + '/bilan_economique.html', reload: noop },
    matchMedia: () => ({ matches: false, addEventListener: noop, addListener: noop }),
    addEventListener: noop, removeEventListener: noop,
    setTimeout: (f, ms) => { const h = setTimeout(f, ms); if (h.unref) h.unref(); return h; },
    clearTimeout, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: f => setTimeout(f, 0),
    getComputedStyle: () => ({ backgroundColor: 'rgb(255,255,255)', getPropertyValue: () => '' }),
    innerWidth: 1280, innerHeight: 800, scrollY: 0,
    ResizeObserver: class { observe() {} disconnect() {} },
    HTMLElement: class {}, Element: class {},
    URL: Object.assign(URL, { createObjectURL: () => 'blob:mock', revokeObjectURL: noop }),
    Blob: class MockBlob { constructor(parts, opts) { this.parts = parts; this.type = (opts && opts.type) || ''; } },
    AbortController, TextEncoder, TextDecoder,
    Date, Math, JSON, Promise, Set, Map, Array, Object, String, Number, Boolean, RegExp, Error, TypeError,
    Uint8Array, ArrayBuffer, isNaN, isFinite, parseInt, parseFloat, encodeURIComponent, decodeURIComponent, Intl,
    fetch: async (url, opts) => {
      fetchCalls.push({ url: String(url), method: (opts && opts.method) || 'GET', body: opts && opts.body });
      return { ok: true, status: 200, json: async () => ({}), text: async () => '', blob: async () => new ctx.Blob(['img'], { type: 'image/jpeg' }) };
    }
  };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  // Exécute les scripts principaux sauf le bloc SW final
  for (let i = 0; i < scripts.length; i++) {
    const s = scripts[i];
    if (s.indexOf('navigator.serviceWorker.register') !== -1) continue;
    vm.runInContext(s, ctx, { filename: 'bilan_economique.html#script-' + i });
  }
  return { ctx, ls, idb, fetchCalls, ev: code => vm.runInContext(code, ctx) };
}

(async () => {
  /* ==== 1. Export complet -> vidage total -> restauration -> consultation -> rechargement à froid ==== */
  {
    const { ev, ls, idb } = creerContexte('suivi-optimisation-projet.surge.sh');
    const spfTexte = [
      '; Programme synthese Lot 0',
      'N10 G96 S1500 M3',
      'N20 T521 D1',
      'N30 G1 X240 F0.35',
      'N40 M870',
      'N50 M30'
    ].join('\n');
    const pjFicheData = 'data:application/pdf;base64,' + 'A'.repeat(4200);
    const pjPlanData = 'data:image/jpeg;base64,' + 'B'.repeat(4100);

    // Construire un jeu synthétique complet (zéro donnée PROD)
    await ev(`(async () => {
      const refFiche = await pjStocker(${JSON.stringify(pjFicheData)});
      const refPlan = await pjStocker(${JSON.stringify(pjPlanData)});
      const opSyn = normalizeOp({
        id: 'o_syn_20', nom: 'OP20', ordre: 20,
        economie: { tempsCycleRef: { v: 42.5, le: '2026-12-01' } },
        ficheOutil: { filename: 'fiche_test.pdf', mime: 'application/pdf', stockage: 'fichier', dataUrl: refFiche },
        scenarios: [{
          id: 's_syn_1', name: 'Scénario Synthèse Vc1500', baseline: true, statut: 'test',
          outils: [{
            id: 't_syn_1', numero: 'T521', nom: 'Ébauche ext.',
            plan: { filename: 'plan_T521.jpg', mime: 'image/jpeg', stockage: 'fichier', dataUrl: refPlan },
            logements: [{ id: 'lg_syn_1', nom: 'D1 Ébauche', ref: 'SNMX SL506', vc: 1500, f: 0.35, charniere: 120, tempsCoupe: 8.4 }]
          }],
          essais: [{
            id: 'e_syn_1', titre: 'Essai validation synthèse', date: '2026-12-01', equipe: 'Matin',
            observations: 'Compte rendu synthèse : copeau court, Ra stable.',
            conclusion: 'Tenue conforme au moins 60 pièces.',
            programme: 'L_SYN_OP20.SPF',
            cloture: { statut: 'termine', pieces: 60, date: '2026-12-01', motif: 'Fin de lot' },
            prelevements: [{ id: 'p_syn_1', piece: '60', batt: '0.032', logementId: 'lg_syn_1', usure: '0.18' }]
          }],
          scrapLog: [{ id: 'r_syn_1', date: '2026-12-01', equipe: 'Matin', produites: '60', rebutees: '0' }]
        }],
        programmes: []
      });
      const dep = await pgDeposerVersion(opSyn, {
        nom: 'L_SYN_OP20.SPF', nomFichier: 'L_SYN_OP20.SPF', texte: ${JSON.stringify(spfTexte)},
        statut: 'en_machine', dateAjout: '2026-12-01', commentaire: 'Version machine test'
      });
      if (!dep.ok) throw new Error('dépôt pg échoué: ' + dep.raison);
      pgDefinirStatut(dep.programme, dep.version.id, 'en_machine', '2026-12-01');
      opSyn.programmes[0].versions[0].notes.push({ id: 'pn_syn_1', ligne: 4, texte: 'Vérifier M870 actif', auteur: 'Test', creeLe: '2026-12-01T10:00:00Z' });

      lignes = [normalizeLigne({
        id: 'l_syn_1', nom: 'LIGNE-SYN-1', coutHoraire: '68',
        economie: { coutHoraire: { v: 68, le: '2026-12-01' } },
        references: [{
          id: 'r_syn_1', nom: 'DISQUE-SYN-300', productionAnnuelle: '50000',
          economie: { prixBrut: { v: 18.5, le: '2026-12-01' } },
          ops: [opSyn]
        }]
      })];
      projets = [normalizeProjet({ id: 'pj_syn_1', nom: 'Chantier Synthèse', responsable: 'Matis', tags: [{ ligneId: 'l_syn_1', referenceId: 'r_syn_1', opId: 'o_syn_20', scenarioId: 's_syn_1' }] })];
      responsables = [{ id: 'resp_1', nom: 'Matis', couleur: '#1B5EA6' }];
      backlog = [{ id: 'bk_1', titre: 'Idée synthèse', statut: 'ouvert' }];
      specsUsine = normaliserSpecsUsine({ battement: 0.045, ve: 0.012, defauts: [{ id: 'ra', libelle: 'Ra piste', min: null, max: 6.3 }] });
      livraisons = [normalizeLivraison({ id: 'lv_syn_1', nom: 'Livraison Décembre', date: '2026-12-01', gainsActes: 12400 })];
      catalogue = [normalizeArticleCat({ mabec: 'MABEC-SYN-1', designation: 'SNMX SL506', prix: 14.2 })];
      plan = [normalizePlanEntry({ mabec: 'MABEC-SYN-1', stock: 120, mini: 40 })];
      conso2025 = normalizeConso2025({ lueLe: '2026-12-01', fichier: 'conso2025_syn.xlsx', parMabec: { 'MABEC-SYN-1': { parSection: { 'EMAG 1': 300 } } } });
      consoReelle = { parArticle: { 'MABEC-SYN-1': { qte: 12, montant: 170.4 } }, source: 'test.xlsx' };
      planSource = 'reel';
      consoSemaines = 26;
      planReglages = { margeSecurite: 1.25, delaiSemaines: 4 };
      synchroNote = { texte: 'Note de synchro synthèse', par: 'Test', le: '2026-12-01T12:00:00Z' };
      derniereVisite = '2026-12-01';
      activeLigneId = 'l_syn_1'; activeReferenceId = 'r_syn_1'; activeOpId = 'o_syn_20';
      data = opSyn.scenarios; config = opSyn.config; activeId = 's_syn_1';
      saveData();
    })()`);

    // Export complet
    const jsonExport = await ev('(async () => JSON.stringify(await construirePayloadExport()))()');
    const objExport = JSON.parse(jsonExport);
    const clesPartagees = ev('SY_CLES_PARTAGEES');
    const manquantesExport = clesPartagees.filter(k => objExport[k] === undefined || objExport[k] === null);
    t('export JSON porte les 12 clés SY_CLES_PARTAGEES', manquantesExport.length === 0, 'manquantes=' + manquantesExport.join(','));
    t('export JSON inline les PJ et le texte complet du programme CN',
      objExport.lignes[0].references[0].ops[0].ficheOutil.dataUrl === pjFicheData
      && objExport.lignes[0].references[0].ops[0].scenarios[0].outils[0].plan.dataUrl === pjPlanData
      && objExport.lignes[0].references[0].ops[0].programmes[0].versions[0].contenu === spfTexte);

    // Vidage INTÉGRAL mémoire + localStorage + IndexedDB
    ls.clear();
    idb.vider();
    ev(`(() => {
      lignes = []; projets = []; responsables = []; backlog = [];
      specsUsine = {}; livraisons = []; catalogue = []; plan = [];
      conso2025 = null; consoReelle = null; planSource = 'theo'; consoSemaines = 52; planReglages = {};
      synchroNote = null; derniereVisite = null;
      data = []; activeLigneId = null; activeReferenceId = null; activeOpId = null; activeId = null;
      Object.keys(pgContenuMem).forEach(k => delete pgContenuMem[k]);
      if (typeof syMem !== 'undefined' && syMem && syMem.blobs) syMem.blobs = {};
      pjBase = null;
    })()`);
    t('vidage intégral avant restauration confirmé', ls.size === 0 && idb.taille('spk_pj', 'pj') === 0 && ev('lignes.length') === 0);

    // Restauration depuis le JSON exporté
    await ev(`(async () => {
      const parsed = JSON.parse(${JSON.stringify(jsonExport)});
      const prep = preparerImportDepuis(parsed);
      if (!prep) throw new Error('preparerImportDepuis a renvoyé null');
      importEnAttente = Object.assign({ parsed }, prep);
      appliquerImport('remplace');
      if (appliquerImport.dernierePersistance) await appliquerImport.dernierePersistance;
    })()`);

    async function verifierConsultation(phase) {
      const res = await ev(`(async () => {
        const l = lignes[0], r = l.references[0], op = r.ops[0], sc = op.scenarios[0];
        const pg = op.programmes[0], pv = pg.versions[0];
        const es = sc.essais[0];
        const txtPg = await pgLireContenu(pv);
        const fiche = await pjResoudre(op.ficheOutil.dataUrl);
        const planOutil = await pjResoudre(sc.outils[0].plan.dataUrl);
        return {
          txtPgOk: txtPg === ${JSON.stringify(spfTexte)},
          noteOk: pv.notes.length === 1 && pv.notes[0].ligne === 4 && /M870/.test(pv.notes[0].texte),
          statutMachineOk: pv.statut === 'en_machine' && pv.enMachineDepuis === '2026-12-01',
          pjOk: fiche === ${JSON.stringify(pjFicheData)} && planOutil === ${JSON.stringify(pjPlanData)},
          liensOk: es.programme === 'L_SYN_OP20.SPF' && es.prelevements[0].logementId === 'lg_syn_1',
          crOk: /copeau court/.test(es.observations) && /au moins 60/.test(es.conclusion) && es.cloture && es.cloture.pieces === 60,
          ecoOk: l.economie.coutHoraire.v === 68 && r.economie.prixBrut.v === 18.5 && op.economie.tempsCycleRef.v === 42.5,
          livOk: livraisons.length === 1 && livraisons[0].nom === 'Livraison Décembre' && livraisons[0].gainsActes === 12400,
          planCatOk: catalogue.length === 1 && catalogue[0].mabec === 'MABEC-SYN-1' && plan.length === 1 && plan[0].mabec === 'MABEC-SYN-1',
          consoSpecsOk: !!conso2025 && conso2025.parMabec['MABEC-SYN-1'].parSection['EMAG 1'] === 300
            && !!consoReelle && planSource === 'reel' && consoSemaines === 26
            && planReglages.margeSecurite === 1.25
            && specsUsine.battement === 0.045 && specsUsine.ve === 0.012 && specsUsine.defauts.length === 1,
          projRespOk: projets.length === 1 && projets[0].nom === 'Chantier Synthèse' && responsables.length === 1 && backlog.length === 1,
          synchroNoteOk: !!synchroNote && synchroNote.texte === 'Note de synchro synthèse' && synchroNote.par === 'Test',
          derniereVisiteOk: derniereVisite === '2026-12-01'
        };
      })()`);
      const kEchec = Object.keys(res).filter(k => !res[k]);
      t(phase + ' : consultation complète (programme CN + notes + en_machine + PJ + liens + CR + 12 clés + économie + synchroNote + derniereVisite)',
        kEchec.length === 0, 'échecs=' + kEchec.join(','));
    }

    // Passe 1 : juste après restauration
    await verifierConsultation('Passe 1 (post-restauration)');

    // Passe 2 : redémarrage à froid simulé (vidage complet RAM + pgContenuMem + syMem.blobs, seul localStorage + IndexedDB restent)
    ev(`(() => {
      lignes = []; projets = []; responsables = []; backlog = [];
      specsUsine = {}; livraisons = []; catalogue = []; plan = [];
      conso2025 = null; consoReelle = null; planSource = 'theo'; consoSemaines = 52; planReglages = {};
      synchroNote = null; derniereVisite = null;
      data = []; activeLigneId = null; activeReferenceId = null; activeOpId = null; activeId = null;
      Object.keys(pgContenuMem).forEach(k => delete pgContenuMem[k]);
      if (typeof syMem !== 'undefined' && syMem && syMem.blobs) syMem.blobs = {};
      loadAll();
    })()`);
    await verifierConsultation('Passe 2 (répétabilité après redémarrage à froid)');
  }

  /* ==== 1 bis. Mode FUSION complet (local + entrant -> fusion -> redémarrage à froid) ==== */
  {
    const { ev } = creerContexte('suivi-optimisation-projet.surge.sh');
    const spfLoc = '; Programme local\nN10 G96 S1200 M3\nN20 M30';
    const spfEnt = '; Programme entrant\nN10 G96 S1500 M3\nN20 T521 D1\nN30 M870\nN40 M30';
    const pjLocData = 'data:application/pdf;base64,' + 'C'.repeat(4100);
    const pjEntData = 'data:image/jpeg;base64,' + 'D'.repeat(4150);

    // 1) État local existant
    await ev(`(async () => {
      const refPjLoc = await pjStocker(${JSON.stringify(pjLocData)});
      const opLoc = normalizeOp({
        id: 'o_fus_20', nom: 'OP20', ordre: 20,
        economie: { tempsCycleRef: { v: 44.0, le: '2026-11-28' } },
        ficheOutil: { filename: 'fiche_loc.pdf', mime: 'application/pdf', stockage: 'fichier', dataUrl: refPjLoc },
        scenarios: [{
          id: 's_fus_1', name: 'Scénario Fusion', baseline: true, statut: 'test',
          outils: [{
            id: 't_fus_1', numero: 'T521', nom: 'Ébauche',
            logements: [{ id: 'lg_fus_1', nom: 'D1', ref: 'SNMX SL506', vc: 1200, f: 0.35, charniere: 100 }]
          }],
          essais: [{
            id: 'e_fus_loc', titre: 'Essai local', date: '2026-11-28',
            observations: 'Observation locale',
            programme: 'L_LOC.SPF',
            prelevements: [{ id: 'p_fus_loc', piece: '30', batt: '0.025', logementId: 'lg_fus_1' }]
          }],
          scrapLog: []
        }],
        programmes: []
      });
      const depLoc = await pgDeposerVersion(opLoc, {
        nom: 'L_LOC.SPF', nomFichier: 'L_LOC.SPF', texte: ${JSON.stringify(spfLoc)},
        statut: 'en_machine', dateAjout: '2026-11-28'
      });
      pgDefinirStatut(depLoc.programme, depLoc.version.id, 'en_machine', '2026-11-28');
      opLoc.programmes[0].versions[0].notes.push({ id: 'pn_loc_1', ligne: 2, texte: 'Note locale', auteur: 'Loc', creeLe: '2026-11-28T08:00:00Z' });

      lignes = [normalizeLigne({
        id: 'l_fus_1', nom: 'LIGNE-FUS', coutHoraire: '65',
        economie: { coutHoraire: { v: 65, le: '2026-11-28' } },
        references: [{
          id: 'r_fus_1', nom: 'DISQUE-FUS', productionAnnuelle: '40000',
          economie: { prixBrut: { v: 17.0, le: '2026-11-28' } },
          ops: [opLoc]
        }]
      })];
      projets = [normalizeProjet({ id: 'pj_fus_loc', nom: 'Chantier Local', tags: [{ ligneId: 'l_fus_1', referenceId: 'r_fus_1', opId: 'o_fus_20', scenarioId: 's_fus_1' }] })];
      responsables = [{ id: 'resp_loc', nom: 'Alice', couleur: '#1B5EA6' }];
      backlog = [{ id: 'bk_loc', titre: 'Idée locale', statut: 'ouvert' }];
      specsUsine = normaliserSpecsUsine({ battement: 0.04, ve: 0.01 });
      livraisons = [normalizeLivraison({ id: 'lv_loc', nom: 'Livraison Nov', date: '2026-11-28', gainsActes: 5000 })];
      catalogue = [normalizeArticleCat({ mabec: 'MABEC-LOC', designation: 'Plaquette Loc', prix: 10.5 })];
      plan = [normalizePlanEntry({ mabec: 'MABEC-LOC', stock: 80, mini: 20 })];
      conso2025 = normalizeConso2025({ lueLe: '2026-11-28', fichier: 'loc.xlsx', parMabec: { 'MABEC-LOC': { parSection: { 'EMAG 1': 100 } } } });
      consoReelle = { parArticle: { 'MABEC-LOC': { qte: 5, montant: 52.5 } }, source: 'loc.xlsx' };
      planSource = 'theo';
      consoSemaines = 52;
      planReglages = { margeSecurite: 1.1 };
      synchroNote = { texte: 'Note locale ancienne', par: 'Alice', le: '2026-11-28T09:00:00Z' };
      derniereVisite = '2026-11-25';
      revision = 10;
      activeLigneId = 'l_fus_1'; activeReferenceId = 'r_fus_1'; activeOpId = 'o_fus_20';
      data = opLoc.scenarios; config = opLoc.config; activeId = 's_fus_1';
      saveData();
    })()`);

    // 2) Export entrant synthétique (combinaison de nouvelles entités + compléments)
    const entrantObj = {
      format: 8,
      revision: 12,
      lignes: [{
        id: 'l_fus_1', nom: 'LIGNE-FUS', coutHoraire: '65',
        economie: { coutHoraire: { v: 99, le: '2026-12-02' }, heuresAn: { v: 3800, le: '2026-12-02' } },
        references: [{
          id: 'r_fus_1', nom: 'DISQUE-FUS', productionAnnuelle: '40000',
          economie: { tauxRebutRef: { v: 1.5, le: '2026-12-02' } },
          ops: [{
            id: 'o_fus_20', nom: 'OP20', ordre: 20,
            economie: { tempsCycleRef: { v: 50, le: '2026-12-02' }, tempsCoupeRef: { v: 19.2, le: '2026-12-02' } },
            scenarios: [{
              id: 's_fus_1', name: 'Scénario Fusion', baseline: true, statut: 'test',
              outils: [{
                id: 't_fus_1', numero: 'T521', nom: 'Ébauche',
                logements: [{ id: 'lg_fus_1', nom: 'D1', ref: 'SNMX SL506', vc: 1200, f: 0.35, charniere: 100 }]
              }],
              essais: [{
                id: 'e_fus_ent', titre: 'Essai entrant', date: '2026-12-02',
                observations: 'Observation entrante Vc1500',
                programme: 'L_ENT.SPF',
                prelevements: [{ id: 'p_fus_ent', piece: '60', batt: '0.028', logementId: 'lg_fus_1' }]
              }],
              scrapLog: []
            }, {
              id: 's_fus_2', name: 'Scénario Entrant PJ', baseline: false, statut: 'test',
              outils: [{
                id: 't_fus_2', numero: 'T523', nom: 'Finition',
                plan: { filename: 'plan_ent.jpg', mime: 'image/jpeg', stockage: 'fichier', dataUrl: pjEntData },
                logements: [{ id: 'lg_fus_2', nom: 'D2', ref: 'SNMX SL500', vc: 975, f: 0.30, charniere: 80 }]
              }],
              essais: [],
              scrapLog: []
            }],
            programmes: [{
              id: 'pg_fus_ent', nom: 'L_ENT.SPF',
              versions: [{
                id: 'pv_fus_ent', numero: 1, nomFichier: 'L_ENT.SPF', statut: 'en_machine',
                dateAjout: '2026-12-02', enMachineDepuis: '2026-12-02',
                contenu: spfEnt,
                notes: [{ id: 'pn_ent_1', ligne: 3, texte: 'M870 vérifié', auteur: 'Bob', creeLe: '2026-12-02T10:00:00Z' }]
              }]
            }]
          }]
        }]
      }],
      projets: [{ id: 'pj_fus_ent', nom: 'Chantier Entrant', tags: [{ ligneId: 'l_fus_1', referenceId: 'r_fus_1', opId: 'o_fus_20', scenarioId: 's_fus_1' }] }],
      responsables: [{ id: 'resp_ent', nom: 'Bob', couleur: '#2E7D32' }],
      backlog: [{ id: 'bk_ent', titre: 'Idée entrante', statut: 'ouvert' }],
      specsUsine: { battement: 0.05, ve: 0.015 },
      livraisons: [{ id: 'lv_ent', nom: 'Livraison Déc', date: '2026-12-02', gainsActes: 8500 }],
      catalogue: [{ mabec: 'MABEC-ENT', designation: 'Plaquette Ent', prix: 13.0 }],
      plan: [{ mabec: 'MABEC-ENT', stock: 150, mini: 30 }],
      conso2025: { lueLe: '2026-12-02', fichier: 'ent.xlsx', parMabec: { 'MABEC-ENT': { parSection: { 'EMAG 1': 250 } } } },
      consoReelle: { parArticle: { 'MABEC-ENT': { qte: 10, montant: 130 } }, source: 'ent.xlsx' },
      planSource: 'reel',
      consoSemaines: 26,
      planReglages: { delaiSemaines: 3 },
      synchroNote: { texte: 'Note entrante plus récente', par: 'Bob', le: '2026-12-02T14:00:00Z' },
      derniereVisite: '2026-12-02'
    };

    // 3) Appliquer la fusion
    await ev(`(async () => {
      const parsed = ${JSON.stringify(entrantObj)};
      const prep = preparerImportDepuis(parsed);
      if (!prep) throw new Error('preparerImportDepuis fusion a renvoyé null');
      importEnAttente = Object.assign({ parsed }, prep);
      appliquerImport('fusion');
      if (appliquerImport.dernierePersistance) await appliquerImport.dernierePersistance;
    })()`);

    // Vérifier qu'une seconde fusion avec synchroNote null et derniereVisite plus ancienne n'écrase PAS les valeurs existantes
    await ev(`(async () => {
      const parsedVide = Object.assign({}, ${JSON.stringify(entrantObj)}, { synchroNote: null, derniereVisite: '2026-10-01' });
      const prep = preparerImportDepuis(parsedVide);
      importEnAttente = Object.assign({ parsed: parsedVide }, prep);
      appliquerImport('fusion');
      if (appliquerImport.dernierePersistance) await appliquerImport.dernierePersistance;
    })()`);

    // 4) Redémarrage à froid (vidage RAM + loadAll)
    ev(`(() => {
      lignes = []; projets = []; responsables = []; backlog = [];
      specsUsine = {}; livraisons = []; catalogue = []; plan = [];
      conso2025 = null; consoReelle = null; planSource = 'theo'; consoSemaines = 52; planReglages = {};
      synchroNote = null; derniereVisite = null;
      data = []; activeLigneId = null; activeReferenceId = null; activeOpId = null; activeId = null;
      Object.keys(pgContenuMem).forEach(k => delete pgContenuMem[k]);
      if (typeof syMem !== 'undefined' && syMem && syMem.blobs) syMem.blobs = {};
      loadAll();
    })()`);

    const resFus = await ev(`(async () => {
      const l = lignes[0], r = l.references[0], op = r.ops[0], sc = op.scenarios.find(x => x.id === 's_fus_1'), sc2 = op.scenarios.find(x => x.id === 's_fus_2');
      const pgLoc = op.programmes.find(p => p.nom === 'L_LOC.SPF');
      const pgEnt = op.programmes.find(p => p.nom === 'L_ENT.SPF');
      const txtLoc = pgLoc ? await pgLireContenu(pgLoc.versions[0]) : null;
      const txtEnt = pgEnt ? await pgLireContenu(pgEnt.versions[0]) : null;
      const ficheLoc = op.ficheOutil ? await pjResoudre(op.ficheOutil.dataUrl) : null;
      const planEnt = (sc2 && sc2.outils[0] && sc2.outils[0].plan) ? await pjResoudre(sc2.outils[0].plan.dataUrl) : null;
      return {
        essaisFusionnes: sc.essais.length === 2 && sc.essais.some(e => e.id === 'e_fus_loc') && sc.essais.some(e => e.id === 'e_fus_ent'),
        liensOk: sc.essais.find(e => e.id === 'e_fus_ent').programme === 'L_ENT.SPF'
          && sc.essais.find(e => e.id === 'e_fus_ent').prelevements[0].logementId === 'lg_fus_1',
        ecoFusionOk: l.economie.coutHoraire.v === 65 && l.economie.heuresAn.v === 3800
          && r.economie.prixBrut.v === 17.0 && r.economie.tauxRebutRef.v === 1.5
          && op.economie.tempsCycleRef.v === 44.0 && op.economie.tempsCoupeRef.v === 19.2,
        pgTextesOk: txtLoc === ${JSON.stringify(spfLoc)} && txtEnt === ${JSON.stringify(spfEnt)},
        pgNotesStatutOk: !!pgLoc && pgLoc.versions[0].notes.length === 1
          && !!pgEnt && pgEnt.versions[0].notes.length === 1 && /M870/.test(pgEnt.versions[0].notes[0].texte)
          && pgEnt.versions[0].statut === 'en_machine',
        pjOk: ficheLoc === ${JSON.stringify(pjLocData)} && planEnt === ${JSON.stringify(pjEntData)},
        projRespBacklogOk: projets.length === 2 && responsables.length === 2 && backlog.length === 2,
        livCatPlanOk: livraisons.length === 2 && catalogue.length === 2 && plan.length === 2,
        consoPlanOk: !!conso2025 && !!conso2025.parMabec['MABEC-ENT']
          && !!consoReelle && !!consoReelle.parArticle['MABEC-ENT']
          && planSource === 'reel' && consoSemaines === 26
          && planReglages.margeSecurite === 1.1 && planReglages.delaiSemaines === 3,
        specsOk: specsUsine.battement === 0.04 && specsUsine.ve === 0.01,
        synchroNoteOk: !!synchroNote && synchroNote.texte === 'Note entrante plus récente' && synchroNote.par === 'Bob',
        derniereVisiteOk: derniereVisite === '2026-12-02'
      };
    })()`);
    const kFusEchec = Object.keys(resFus).filter(k => !resFus[k]);
    t('Mode fusion complet + redémarrage à froid (12 clés + .economie + CN + PJ + liens + synchroNote + derniereVisite)',
      kFusEchec.length === 0, 'échecs=' + kFusEchec.join(','));

    // 5) Comparaison horodatage synchroNote avec fuseaux horaires différents (Date.parse)
    const tzCas1 = await ev(`(async () => {
      synchroNote = { texte: 'Note locale 13hZ', par: 'Alice', le: '2026-12-02T13:00:00Z' };
      const parsedTz = Object.assign({}, ${JSON.stringify(entrantObj)}, {
        synchroNote: { texte: 'Note entrante 14h+02 (12hZ)', par: 'Bob', le: '2026-12-02T14:00:00+02:00' }
      });
      const prep = preparerImportDepuis(parsedTz);
      importEnAttente = Object.assign({ parsed: parsedTz }, prep);
      appliquerImport('fusion');
      if (appliquerImport.dernierePersistance) await appliquerImport.dernierePersistance;
      return synchroNote;
    })()`);
    t('Fusion synchroNote fuseaux différents : locale 13:00Z conservée face à entrante 14:00+02:00 (12:00Z)',
      !!tzCas1 && tzCas1.texte === 'Note locale 13hZ' && tzCas1.le === '2026-12-02T13:00:00Z',
      JSON.stringify(tzCas1));

    const tzCas2 = await ev(`(async () => {
      synchroNote = { texte: 'Note locale 14h+02 (12hZ)', par: 'Alice', le: '2026-12-02T14:00:00+02:00' };
      const parsedTz = Object.assign({}, ${JSON.stringify(entrantObj)}, {
        synchroNote: { texte: 'Note entrante 13hZ', par: 'Bob', le: '2026-12-02T13:00:00Z' }
      });
      const prep = preparerImportDepuis(parsedTz);
      importEnAttente = Object.assign({ parsed: parsedTz }, prep);
      appliquerImport('fusion');
      if (appliquerImport.dernierePersistance) await appliquerImport.dernierePersistance;
      return synchroNote;
    })()`);
    t('Fusion synchroNote fuseaux différents : entrante 13:00Z retenue face à locale 14:00+02:00 (12:00Z)',
      !!tzCas2 && tzCas2.texte === 'Note entrante 13hZ' && tzCas2.le === '2026-12-02T13:00:00Z',
      JSON.stringify(tzCas2));
  }

  /* ==== 2. Isolement DEV du bucket Storage `photos` (upload préfixé + blocage GET/DELETE hors espace) ==== */
  {
    const { ev, fetchCalls } = creerContexte('suivi-optimisation-projet.surge.sh');
    ev(`cloudSession = { access_token: 'tok_dev_mock', refresh_token: 'ref', expires_at: Date.now() + 3600000, email: 'test@dev' };`);
    t('SY_ESPACE vaut "dev" sur suivi-optimisation-projet.surge.sh', ev('SY_ESPACE') === 'dev', ev('SY_ESPACE'));
    const cheminUp = await ev(`cloudPhotoEnvoyer('e_test/1700.jpg', new Blob(['x'], { type: 'image/jpeg' }))`);
    const postCall = fetchCalls.find(c => c.method === 'POST');
    t('upload DEV préfixe automatiquement par "dev/"',
      cheminUp === 'dev/e_test/1700.jpg' && !!postCall && /\/storage\/v1\/object\/photos\/dev\/e_test\/1700\.jpg$/.test(postCall.url),
      cheminUp + ' | ' + (postCall && postCall.url));

    // Double préfixe évité (dev/dev/...)
    fetchCalls.length = 0;
    const cheminDouble = await ev(`cloudPhotoEnvoyer('dev/dev/e_test/1701.jpg', new Blob(['x'], { type: 'image/jpeg' }))`);
    const postDouble = fetchCalls.find(c => c.method === 'POST');
    t('upload DEV évite le double préfixe dev/dev/...',
      cheminDouble === 'dev/e_test/1701.jpg' && !!postDouble && /\/storage\/v1\/object\/photos\/dev\/e_test\/1701\.jpg$/.test(postDouble.url),
      cheminDouble + ' | ' + (postDouble && postDouble.url));

    // Upload refuse toute traversée ou caractère interdit (0 requête réseau)
    fetchCalls.length = 0;
    const upRefuses = await ev(`(async () => {
      const cas = ['dev/../prod/x.jpg', 'dev/%2e%2e/prod/x.jpg', 'dev/%252e%252e/prod/x.jpg', 'dev/a%2fb/x.jpg', 'dev\\\\x.jpg', '/e_test/1.jpg'];
      let rejetes = 0;
      for (const c of cas) {
        try { await cloudPhotoEnvoyer(c, new Blob(['x'], { type: 'image/jpeg' })); } catch(e) { rejetes++; }
      }
      return rejetes === cas.length;
    })()`);
    t('upload DEV rejette .., %2e%2e, %252e%252e, %2f, \\ et / initial (0 requête réseau)',
      upRefuses === true && fetchCalls.length === 0, 'calls=' + fetchCalls.length);

    // Lecture (cloudPhotoBlob) depuis DEV refuse PROD et toute traversée sans requête réseau
    fetchCalls.length = 0;
    const getRefuses = await ev(`(async () => {
      const cas = ['e_prod/9999.jpg', 'dev/../prod/x.jpg', 'dev/%2e%2e/prod/x.jpg', 'dev/%252e%252e/prod/x.jpg', 'dev/a%2fb/x.jpg', 'dev\\\\x.jpg', 'test-local/123.jpg'];
      let rejetes = 0;
      for (const c of cas) {
        try { await cloudPhotoBlob(c); } catch(e) { rejetes++; }
      }
      return rejetes === cas.length;
    })()`);
    t('DEV bloque strictement toute lecture (cloudPhotoBlob) de chemin PROD ou traversée (0 requête réseau)',
      getRefuses === true && fetchCalls.length === 0, 'calls=' + fetchCalls.length);

    // Lecture autorisée sous dev/
    fetchCalls.length = 0;
    const blobDev = await ev(`cloudPhotoBlob('dev/e_test/lecture_ok.jpg')`);
    t('DEV autorise cloudPhotoBlob sous "dev/"',
      !!blobDev && fetchCalls.length === 1 && /\/storage\/v1\/object\/photos\/dev\/e_test\/lecture_ok\.jpg$/.test(fetchCalls[0].url),
      'calls=' + fetchCalls.length);

    fetchCalls.length = 0;
    const delProd = await ev(`cloudPhotoSupprimer('e_prod/9999.jpg')`);
    const delTrav = await ev(`cloudPhotoSupprimer('dev/../e_prod/9999.jpg')`);
    const delEnc1 = await ev(`cloudPhotoSupprimer('dev/%2e%2e/e_prod/9999.jpg')`);
    const delEnc2 = await ev(`cloudPhotoSupprimer('dev/%252e%252e/e_prod/9999.jpg')`);
    const delSlash = await ev(`cloudPhotoSupprimer('dev/a%2fb/9999.jpg')`);
    const delBack = await ev(`cloudPhotoSupprimer('dev\\\\9999.jpg')`);
    const delOther = await ev(`cloudPhotoSupprimer('test-local/123.jpg')`);
    t('DEV bloque strictement tout DELETE hors préfixe "dev/" ou traversée encodée (0 requête réseau)',
      delProd === false && delTrav === false && delEnc1 === false && delEnc2 === false
      && delSlash === false && delBack === false && delOther === false && fetchCalls.length === 0,
      'calls=' + fetchCalls.length);

    const delDev = await ev(`cloudPhotoSupprimer('dev/e_test/1700.jpg')`);
    const delCall = fetchCalls.find(c => c.method === 'DELETE');
    t('DEV autorise DELETE uniquement sous "dev/"',
      delDev === true && fetchCalls.length === 1 && /\/storage\/v1\/object\/photos\/dev\/e_test\/1700\.jpg$/.test(delCall.url),
      'delDev=' + delDev + ' calls=' + fetchCalls.length);
  }

  /* ==== 3. Fermeture Outils > Checkup hors PROD (DEV / localhost) ==== */
  {
    for (const [label, host, attenduEspace] of [
      ['DEV', 'suivi-optimisation-projet.surge.sh', 'dev'],
      ['localhost', 'localhost', 'test-localhost']
    ]) {
      const { ev, fetchCalls } = creerContexte(host);
      ev(`cloudSession = { access_token: 'tok_mock', refresh_token: 'ref', expires_at: Date.now() + 3600000, email: 'test@dev' };`);
      fetchCalls.length = 0;
      const autorise = ev('checkupLectureAutorisee()');
      await ev('checkupCharger()');
      const etat = ev('({ erreur: checkupEtat.erreur, rows: checkupEtat.rows, chargement: checkupEtat.chargement, espace: SY_ESPACE })');
      const htmlCk = ev('checkupVueHTML(checkupEtat, Date.now())');
      t(label + ' : checkupLectureAutorisee() vaut false et checkupCharger() fait 0 fetch',
        autorise === false && etat.espace === attenduEspace && etat.erreur === 'espace-dev' && etat.rows === null && etat.chargement === false && fetchCalls.length === 0,
        JSON.stringify(etat) + ' calls=' + fetchCalls.length);
      t(label + ' : checkupVueHTML explique l\'indisponibilité DEV sans <table> ni bouton actif',
        /Consultation indisponible en environnement DEV/.test(htmlCk)
        && /checkup_journal/.test(htmlCk)
        && htmlCk.indexOf('<table') === -1
        && /data-ck="recharger" disabled/.test(htmlCk),
        htmlCk.slice(0, 240));
    }
    const { ev: evProd } = creerContexte('suivi-optimisation-septfons.surge.sh');
    t('PROD : checkupLectureAutorisee() vaut true sur suivi-optimisation-septfons.surge.sh (et false sur test-*)',
      evProd('SY_ESPACE') === 'prod' && evProd('checkupLectureAutorisee()') === true
      && evProd('checkupLectureAutorisee("dev")') === false && evProd('checkupLectureAutorisee("test-local")') === false,
      evProd('SY_ESPACE'));
  }

  console.log((echecs ? '  ECHEC ' : '  ok  ') + 'lot0 : ' + ok + ' vérifications passées, ' + echecs + ' échec(s)');
  process.exit(echecs ? 1 : 0);
})().catch(e => { console.log('  ECHEC lot0 : le test a planté — ' + (e && e.stack || e)); process.exit(1); });
