/* Tests Lot 3 (03/12/2026) — Modèle et règles de hiérarchie Reprise → Chantiers → Postes.
   Couvre :
   1. Identifiants stables (Poste, Scénario, Essai, Chantier, entrée de Reprise), parsing
      aller-retour, échappement des caractères spéciaux et invariance au renommage.
   2. Liens bidirectionnels Reprise → Chantiers → Postes et accès direct au Poste sans Chantier.
   3. Compatibilité avec les données existantes (projets format 7/8, arbres format 5 sans
      projets, essais pré-Lot 1, tags morts / doublons, lecture pure sans mutation, voyage
      complet export / import Remplacer & Fusionner / synchro syDecouper → syAssembler).
   4. Règles de comptage (zéro double comptage sur postes/scénarios/essais partagés entre
      plusieurs chantiers, partition exacte, somme des 7 statuts Lot 1, union dédupliquée
      d'attention, critère DV356 des informations anciennes récemment complétées, invariants).
   Lancé seul :  node scripts/test_lot3_hierarchie.js
   Lancé aussi par build_harness.py (porteLot34179).
   Aucune donnée PROD réelle : jeu 100 % synthétique, 0 accès réseau réel. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RACINE = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RACINE, 'bilan_economique.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);

let ok = 0, echecs = 0;
const J = JSON.stringify;
function t(nom, cond, detail) {
  if (cond) { ok++; console.log('  ok  lot3 : ' + nom); }
  else { echecs++; console.log('  ECHEC lot3 : ' + nom + (detail !== undefined ? ' — ' + detail : '')); }
}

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
                put(val, key) { map.set(key, val); setTimeout(() => { if (tx.oncomplete) tx.oncomplete(); }, 0); },
                delete(key) { map.delete(key); setTimeout(() => { if (tx.oncomplete) tx.oncomplete(); }, 0); },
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
  return { api: { open: ouvrir }, vider() { bases.clear(); } };
}

function creerContexte(hostname) {
  const ls = new Map();
  const idb = creerIndexedDBMock();
  const fetchCalls = [];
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
  const win = {
    location: { hostname: hostname || 'localhost', protocol: 'http:', href: 'http://localhost/', hash: '', search: '', pathname: '/' },
    localStorage: storage, sessionStorage: storage, indexedDB: idb.api,
    document: doc, navigator: { userAgent: 'node', clipboard: { writeText: async () => {} } },
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    getComputedStyle: () => ({ backgroundColor: 'rgb(255,255,255)', getPropertyValue: () => '' }),
    scrollTo: noop,
    history: { replaceState: noop, pushState: noop },
    addEventListener: noop, removeEventListener: noop,
    setTimeout, clearTimeout, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: fn => setTimeout(fn, 0),
    alert: noop, confirm: () => true, prompt: () => '',
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: noop },
    Blob: class { constructor(parts) { this.parts = parts; } },
    FileReader: class { readAsDataURL() {} readAsText() {} },
    fetch: async (url, init) => { fetchCalls.push({ url, init }); throw new Error('réseau interdit dans test_lot3'); },
    console, Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Map, Set, Promise, Error,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    structuredClone: globalThis.structuredClone
  };
  win.window = win;
  win.self = win;
  win.globalThis = win;
  const ctx = vm.createContext(win);
  for (const s of scripts) vm.runInContext(s, ctx);
  return { ctx, win, ls, idb, fetchCalls };
}

(async () => {
  const { ctx, fetchCalls } = creerContexte('suivi-optimisation-projet.surge.sh');
  const R = (code) => vm.runInContext(code, ctx);

  /* ── 1. IDENTIFIANTS STABLES & PARSING ALLER-RETOUR ── */
  const pid = R(`identifiantPoste("l/1", "r:2", "op 3")`);
  t('identifiantPoste encode proprement les caractères spéciaux',
    pid === 'poste:l%2F1/r%3A2/op%203', pid);
  const pParsed = R(`parserIdentifiantPoste(${J(pid)})`);
  t('parserIdentifiantPoste restitue exactement ligneId, referenceId, opId',
    pParsed && pParsed.ligneId === 'l/1' && pParsed.referenceId === 'r:2' && pParsed.opId === 'op 3', J(pParsed));

  const scKey = R(`identifiantScenario("l/1", "r:2", "op 3", "sc#4")`);
  const scParsed = R(`parserIdentifiantScenario(${J(scKey)})`);
  t('identifiantScenario / parserIdentifiantScenario aller-retour complet + posteId dérivé',
    scParsed && scParsed.scenarioId === 'sc#4' && scParsed.posteId === pid, J(scParsed));

  const esKey = R(`identifiantEssai("l/1", "r:2", "op 3", "sc#4", "e?5")`);
  const esParsed = R(`parserIdentifiantEssai(${J(esKey)})`);
  t('identifiantEssai / parserIdentifiantEssai aller-retour complet + scenarioKey + posteId',
    esParsed && esParsed.essaiId === 'e?5' && esParsed.scenarioKey === scKey && esParsed.posteId === pid, J(esParsed));

  const chKey = R(`identifiantChantier({ id: "pj/alpha" })`);
  const chParsed = R(`parserIdentifiantChantier(${J(chKey)})`);
  t('identifiantChantier / parserIdentifiantChantier aller-retour',
    chKey === 'ch:pj%2Falpha' && chParsed && chParsed.chantierId === 'pj/alpha', J(chParsed));

  t('identifiantRepriseItem est déterministe',
    R(`identifiantRepriseItem("essai", ${J(esKey)}) === identifiantRepriseItem("essai", ${J(esKey)})`) &&
    R(`identifiantRepriseItem("essai", ${J(esKey)})`).startsWith('rep:essai:es:'));

  t('entrées vides ou malformées renvoient "" / null sans exception',
    R(`identifiantPoste("", "r", "o") === "" &&
       identifiantScenario("l", "", "o", "s") === "" &&
       identifiantEssai("l", "r", "o", "s", "") === "" &&
       identifiantChantier(null) === "" &&
       parserIdentifiantPoste("invalide") === null &&
       parserIdentifiantPoste("poste:a/b") === null &&
       parserIdentifiantScenario("sc:a/b/c") === null &&
       parserIdentifiantEssai("es:a/b/c/d") === null &&
       parserIdentifiantChantier("autre:x") === null`));

  t('normalizeProjet préserve un id existant et génère un uid("pj") si absent',
    R(`normalizeProjet({ id: "pj_fixe", nom: "X" }).id === "pj_fixe" &&
       /^pj[0-9a-z]+$/i.test(normalizeProjet({ nom: "SansId" }).id)`));

  /* ── 2. JEU DE DONNÉES COMPLET (DV356 + CHANTIERS PARTAGÉS + HORS CHANTIER + LEGACY) ── */
  const modele = R(`(() => {
    const mkSc = (id, name, statut, essais) => {
      const sc = normalizeScenario({
        id, name, statut, baseline: statut === "serie",
        outils: [{ id: "t_" + id, numero: "T521", logements: [{ id: "g_" + id, nom: "Piste", prix: 12, aretes: 8, charniere: 80 }] }],
        essais: []
      });
      sc.essais = (essais || []).map(e => Object.assign({ params: { logements: snapshotLogements(sc) }, prelevements: [] }, e));
      return sc;
    };
    const arbre = [
      {
        id: "l_emag1", nom: "EMAG 1",
        references: [{
          id: "r_dv356", nom: "DV356",
          ops: [
            {
              id: "op20", nom: "OP20 Ébauche", opCode: "OP20",
              programmes: [{ id: "pg1", nom: "L120.SPF", versions: [] }],
              scenarios: [
                mkSc("sc_sl506", "SL506 ébauche", "essai", [
                  // Ancien essai observé avant la dernière visite, complété récemment (critère DV356)
                  { id: "e_dv356_old_upd", titre: "Essai 10/10 complété 01/12", date: "2026-10-10",
                    modifieLe: "2026-12-01T14:30:00Z", situation: "termine", resultats: "a_completer",
                    prelevements: [{ piece: 50, vals: {} }] },
                  // Ancien essai pré-Lot 1 clarifié récemment (dateConfirmation >= depuis)
                  { id: "e_legacy_clarif", titre: "Ancien clarifié", date: "2026-10-15",
                    situation: "termine", resultats: "complets", conclusionTech: "conforme_partiel",
                    origineLegacy: { cloture: { motif: "autre", date: "2026-10-16" } },
                    clarification: { par: "Benjamin", le: "2026-12-02", note: "Tenue partielle confirmée" },
                    prelevements: [{ piece: 40, vals: {} }] },
                  // Ancien essai pré-Lot 1 non touché et ambigu (doit sortir dans aClarifier, pas dans changements)
                  { id: "e_legacy_amb", titre: "Ancien arrêt autre", date: "2026-10-02",
                    cloture: { motif: "autre", date: "2026-10-03", detail: "" },
                    prelevements: [] }
                ])
              ]
            },
            {
              id: "op40", nom: "OP40 Finition", opCode: "OP40",
              scenarios: [
                // Poste HORS CHANTIER (parcours atelier direct Matis)
                mkSc("sc_direct", "Direct atelier", "essai", [
                  { id: "e_direct_encours", titre: "Essai direct en cours", date: "2026-11-29",
                    prelevements: [{ piece: 25, vals: {} }] }
                ])
              ]
            }
          ]
        }]
      },
      {
        id: "l_emag2", nom: "EMAG 2",
        references: [{
          id: "r_dv356_2", nom: "DV356",
          ops: [
            {
              id: "op20_2", nom: "OP20", opCode: "OP20",
              scenarios: [
                mkSc("sc_emag2", "SL506 EMAG2", "essai", [
                  // Essai interrompu récemment (motif externe brut)
                  { id: "e_emag2_brut", titre: "Arrêt brut", date: "2026-11-25",
                    situation: "interrompu", motifInterruption: "brut", dateInterruption: "2026-11-25",
                    prelevements: [] }
                ])
              ]
            }
          ]
        }]
      }
    ];
    const pjs = [
      normalizeProjet({
        id: "pj_lkt", nom: "Déploiement SL506 transversal", statut: "encours", responsableId: "resp_ben",
        tags: [
          { ligneId: "l_emag1", referenceId: "r_dv356", opId: "op20", scenarioId: "sc_sl506" },
          // Doublon volontaire
          { ligneId: "l_emag1", referenceId: "r_dv356", opId: "op20", scenarioId: "sc_sl506" },
          // Deuxième ligne (transversal)
          { ligneId: "l_emag2", referenceId: "r_dv356_2", opId: "op20_2", scenarioId: "sc_emag2" },
          // Tag mort (scénario inexistant)
          { ligneId: "l_emag1", referenceId: "r_dv356", opId: "op20", scenarioId: "sc_supprime" }
        ]
      }),
      normalizeProjet({
        id: "pj_dv356", nom: "Qualité DV356 EMAG 1", statut: "encours", responsableId: "resp_mat",
        // Partage sc_sl506 / op20 avec pj_lkt !
        tags: [
          { ligneId: "l_emag1", referenceId: "r_dv356", opId: "op20", scenarioId: "sc_sl506" }
        ]
      }),
      normalizeProjet({
        id: "pj_clos", nom: "Ancien chantier terminé", statut: "termine",
        tags: []
      })
    ];
    const resps = [
      { id: "resp_ben", nom: "Benjamin", couleur: "#1B5EA6" },
      { id: "resp_mat", nom: "Matis", couleur: "#2E7D32" }
    ];
    const bl = [
      { id: "b_open1", titre: "Vérifier LIMS OP20", statut: "nouveau", date: "2026-11-20" },
      { id: "b_open2", titre: "Relancer essais T523", statut: "encours", date: "2026-11-22" },
      { id: "b_done", titre: "Déjà fait", statut: "fait", date: "2026-11-10" },
      { id: "b_ab", titre: "Abandonné", statut: "abandonne", date: "2026-11-11" }
    ];
    const reg = {
      visites: {
        "2026-11-18": { realise: "Point DV356", suite: "Compléter dépouillement SL506", par: "Benjamin" },
        "2026-11-04": { realise: "Point antérieur", suite: "", par: "Matis" }
      }
    };
    const snapAvant = JSON.stringify({ arbre, pjs, resps, bl, reg });
    const m = construireModeleHierarchie({
      lignes: arbre, projets: pjs, responsables: resps, backlog: bl,
      derniereVisite: "2026-11-18", planReglages: reg
    });
    const snapApres = JSON.stringify({ arbre, pjs, resps, bl, reg });
    return { m, pur: snapAvant === snapApres, inv: verifierInvariantsHierarchie(m), arbre, pjs, resps, bl, reg };
  })()`);

  t('construireModeleHierarchie est 100 % pur (aucune mutation des entrées)', modele.pur);
  t('verifierInvariantsHierarchie passe sans erreur', modele.inv.ok, J(modele.inv.erreurs));

  /* ── 3. RÈGLES DE COMPTAGE & ZÉRO DOUBLE COMPTAGE ── */
  const c = modele.m.compteurs;
  t('totalPostes = 3 (EMAG1 OP20, EMAG1 OP40 hors chantier, EMAG2 OP20), jamais 4 malgré partage',
    c.totalPostes === 3, J(c));
  t('partition postes : 2 avec chantier + 1 hors chantier = 3 total, et 1 poste partagé entre 2 chantiers',
    c.postesAvecChantier === 2 && c.postesHorsChantier === 1 && c.postesPartages === 1, J(c));
  t('partition scénarios : 2 avec chantier + 1 hors chantier = 3 total, et 1 scénario partagé',
    c.totalScenarios === 3 && c.scenariosAvecChantier === 2 && c.scenariosHorsChantier === 1 && c.scenariosPartages === 1, J(c));
  t('totalEssais = 5 sans double comptage (somme des chantiers serait 7 + 1 hors chantier)',
    c.totalEssais === 5, J(c));
  t('répartition Lot 1 des 7 statuts respectée (1 a_completer, 1 partiel, 2 arrete, 1 pending, 0 ok, 0 bad)',
    c.essaisParStatut.a_completer === 1 && c.essaisParStatut.partiel === 1 &&
    c.essaisParStatut.arrete === 2 && c.essaisParStatut.pending === 1 &&
    c.essaisParStatut.ok === 0 && c.essaisParStatut.bad === 0, J(c.essaisParStatut));
  t('essaisChanges = 4 (e_dv356_old_upd, e_legacy_clarif, e_direct_encours, e_emag2_brut) — e_legacy_amb exclu des récents',
    c.essaisChanges === 4, J(modele.m.reprise.changements.map(e => e.essaiId)));
  t('DV356 : 2 essais anciens complétés/clarifiés récemment détectés (observation < 2026-11-18, saisie/clarification >= 2026-11-18)',
    c.essaisAnciensCompletesRecemment === 2, J(c));
  t('distinction dateObservation / dateSaisie / dateConfirmation sur les essais DV356', (() => {
    const e1 = modele.m.reprise.changements.find(e => e.essaiId === 'e_dv356_old_upd');
    const e2 = modele.m.reprise.changements.find(e => e.essaiId === 'e_legacy_clarif');
    return e1 && e1.dates.dateObservation === '2026-10-10' && e1.dates.dateSaisie === '2026-12-01' && e1.ancienneCompleteeRecemment === true &&
           e2 && e2.dates.dateObservation === '2026-10-15' && e2.dates.dateConfirmation === '2026-12-02' && e2.dates.origineHistorique === true && e2.ancienneCompleteeRecemment === true;
  })());
  t('incertitudes : 1 à compléter, 1 à clarifier (e_legacy_amb), 1 en cours',
    c.essaisACompleter === 1 && c.essaisAClarifier === 1 && c.essaisEnCours === 1, J(c));
  t('essaisAttentionUniques = 5 (union dédupliquée : un essai récent ET à compléter ne compte qu\'une fois)',
    c.essaisAttentionUniques === 5, J(c));
  t('suites ouvertes = 1 visite (celle avec suite non vide) + 2 backlog ouverts = 3 (fait/abandonne exclus)',
    c.suitesVisite === 1 && c.suitesBacklog === 2 && c.totalSuitesOuvertes === 3, J(c));

  /* ── 4. LIENS REPRISE → CHANTIERS → POSTES ── */
  const chLkt = modele.m.chantiersParId.pj_lkt;
  const chDv = modele.m.chantiersParId.pj_dv356;
  t('chantier transversal détecté (2 lignes : l_emag1 et l_emag2) + 1 tag mort + 1 doublon ignorés',
    chLkt.transversal === true && chLkt.ligneIds.length === 2 && chLkt.compteurs.nbPostes === 2 &&
    chLkt.tagsMorts === 1 && chLkt.tagsDoublons === 1, J(chLkt));
  t('chantier mono-ligne non transversal (pj_dv356)',
    chDv.transversal === false && chDv.compteurs.nbPostes === 1 && chDv.compteurs.nbEssais === 3, J(chDv.compteurs));
  t('Reprise inclut les 2 chantiers actifs et exclut le chantier terminé sans activité',
    J(modele.m.reprise.chantiers.map(x => x.chantierId)) === J(['pj_lkt', 'pj_dv356']),
    J(modele.m.reprise.chantiers.map(x => x.chantierId)));
  t('Reprise remonte le poste hors chantier actif (EMAG 1 OP40) pour le parcours atelier sans détour',
    modele.m.reprise.postesHorsChantier.length === 1 && modele.m.reprise.postesHorsChantier[0].opId === 'op40',
    J(modele.m.reprise.postesHorsChantier.map(p => p.posteId)));

  const bidir = R(`(() => {
    const arbre = ${J(modele.arbre)};
    const pjs = ${J(modele.pjs)};
    const pidShared = identifiantPoste("l_emag1", "r_dv356", "op20");
    const pidDirect = identifiantPoste("l_emag1", "r_dv356", "op40");
    const pFound = resoudrePosteParId(pidShared, arbre);
    const pMissing = resoudrePosteParId(identifiantPoste("l_emag1", "r_dv356", "op999"), arbre);
    const chsShared = resoudreChantiersDuPoste(pidShared, pjs, arbre).map(p => p.id);
    const chsDirect = resoudreChantiersDuPoste(pidDirect, pjs, arbre).map(p => p.id);
    const postesLkt = resoudrePostesDuChantier("pj_lkt", arbre, pjs).map(p => p.posteId);
    return { pFound: !!pFound && pFound.op.id === "op20", pMissing, chsShared, chsDirect, postesLkt };
  })()`);
  t('resoudrePosteParId retrouve le poste existant et renvoie null pour un poste inconnu',
    bidir.pFound === true && bidir.pMissing === null, J(bidir));
  t('resoudreChantiersDuPoste renvoie les 2 chantiers du poste partagé et [] pour le poste hors chantier',
    J(bidir.chsShared) === J(['pj_lkt', 'pj_dv356']) && J(bidir.chsDirect) === J([]), J(bidir));
  t('resoudrePostesDuChantier déduplique les postes du chantier transversal (2 postes)',
    bidir.postesLkt.length === 2, J(bidir.postesLkt));

  /* ── 5. INVARIANCE DES IDENTIFIANTS AU RENOMMAGE ── */
  const invRen = R(`(() => {
    const arbre = ${J(modele.arbre)};
    const pjs = ${J(modele.pjs)};
    const m1 = construireModeleHierarchie({ lignes: arbre, projets: pjs, derniereVisite: "2026-11-18" });
    const ids1 = {
      postes: m1.postes.map(p => p.posteId),
      chantiers: m1.chantiers.map(c => c.chantierKey),
      repriseChg: m1.reprise.changements.map(e => e.repriseId)
    };
    arbre[0].nom = "EMAG 1 (renommée)";
    arbre[0].references[0].nom = "DV356-NEW";
    arbre[0].references[0].ops[0].nom = "OP20 renommée";
    arbre[0].references[0].ops[0].scenarios[0].name = "Scénario renommé";
    arbre[0].references[0].ops[0].scenarios[0].essais[0].titre = "Titre renommé";
    pjs[0].nom = "Chantier renommé";
    const m2 = construireModeleHierarchie({ lignes: arbre, projets: pjs, derniereVisite: "2026-11-18" });
    const ids2 = {
      postes: m2.postes.map(p => p.posteId),
      chantiers: m2.chantiers.map(c => c.chantierKey),
      repriseChg: m2.reprise.changements.map(e => e.repriseId)
    };
    return { same: JSON.stringify(ids1) === JSON.stringify(ids2), ids1, ids2 };
  })()`);
  t('renommer ligne / référence / OP / scénario / essai / chantier ne change aucun identifiant stable',
    invRen.same, J(invRen));

  /* ── 6. COMPATIBILITÉ FORMAT 5 (SANS PROJETS) & SANS DATE DE VISITE ── */
  const sansProj = R(`(() => {
    const m = construireModeleHierarchie({
      lignes: ${J(modele.arbre)}, projets: [], responsables: [], backlog: [],
      derniereVisite: null, planReglages: null
    });
    return { ok: verifierInvariantsHierarchie(m).ok, c: m.compteurs, nbChg: m.reprise.changements.length };
  })()`);
  t('compatibilité format 5 (zéro projet, zéro derniereVisite) : tous les postes accessibles hors chantier',
    sansProj.ok && sansProj.c.totalPostes === 3 && sansProj.c.postesHorsChantier === 3 &&
    sansProj.c.totalChantiers === 0 && sansProj.nbChg === 5, J(sansProj));

  /* ── 7. COMPATIBILITÉ EXPORT / IMPORT / SYNCHRO ALLER-RETOUR ── */
  const rt = await R(`(async () => {
    lignes = ${J(modele.arbre)};
    projets = ${J(modele.pjs)};
    responsables = ${J(modele.resps)};
    backlog = ${J(modele.bl)};
    derniereVisite = "2026-11-18";
    planReglages = ${J(modele.reg)};
    activeLigneId = "l_emag1";
    activeReferenceId = "r_dv356";
    activeOpId = "op20";
    data = lignes[0].references[0].ops[0].scenarios;
    activeId = data[0].id;
    const mAvant = construireModeleHierarchie();
    const payload = await construirePayloadExport();
    // Aller-retour synchro syDecouper → syAssembler
    const dec = syDecouper(payload);
    const plat = {};
    Object.keys(dec.shards).forEach(k => { plat[k] = dec.shards[k].body; });
    const re = syAssembler(plat);
    const mSync = construireModeleHierarchie({
      lignes: re.lignes, projets: re.projets, responsables: re.responsables,
      backlog: re.backlog, derniereVisite: payload.derniereVisite, planReglages: re.planReglages
    });
    return {
      invAvant: verifierInvariantsHierarchie(mAvant).ok,
      invSync: verifierInvariantsHierarchie(mSync).ok,
      memeCompteurs: JSON.stringify(mAvant.compteurs) === JSON.stringify(mSync.compteurs),
      memePostes: JSON.stringify(mAvant.postes.map(p => p.posteId)) === JSON.stringify(mSync.postes.map(p => p.posteId)),
      memeChantiers: JSON.stringify(mAvant.chantiers.map(c => c.chantierKey)) === JSON.stringify(mSync.chantiers.map(c => c.chantierKey))
    };
  })()`);
  t('aller-retour export + synchro (syDecouper → syAssembler) conserve 100 % des IDs et compteurs',
    rt.invAvant && rt.invSync && rt.memeCompteurs && rt.memePostes && rt.memeChantiers, J(rt));

  /* ── 8. DÉTECTION D'ANOMALIES PAR verifierInvariantsHierarchie ── */
  const koCheck = R(`(() => {
    const m = construireModeleHierarchie({ lignes: ${J(modele.arbre)}, projets: ${J(modele.pjs)}, derniereVisite: "2026-11-18" });
    m.compteurs.totalPostes = 99;
    m.reprise.changements.push(m.reprise.changements[0]);
    const r = verifierInvariantsHierarchie(m);
    return { ok: r.ok, n: r.erreurs.length };
  })()`);
  t('verifierInvariantsHierarchie détecte un double comptage ou une partition cassée',
    koCheck.ok === false && koCheck.n >= 2, J(koCheck));

  t('zéro requête réseau (Supabase / fetch) pendant toute la suite Lot 3',
    fetchCalls.length === 0, J(fetchCalls));

  console.log((echecs ? 'ECHEC lot3 : ' : '  ok  lot3 : ') + ok + ' vérifications passées, ' + echecs + ' échec(s)');
  process.exit(echecs ? 1 : 0);
})();
