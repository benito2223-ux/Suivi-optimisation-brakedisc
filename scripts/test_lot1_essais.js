/* Tests Lot 1 (02/12/2026) — Représenter fidèlement les essais.
   Trois dimensions indépendantes (situation · résultats · conclusion technique), repères de
   pièces bornés, fin normale sans motif, charnière cible intacte, anciens essais clarifiables
   sans perte, voyage des champs (export / restauration Remplacer + Fusionner / synchro).
   Passe corrective (fix1, 02/12/2026) : « Enregistrer » à l'identique ne consomme pas le
   « ⚠ À clarifier » ; retour « En cours » sans date de fin ni choix de résultats ; date
   d'interruption affichée partout ; motif jamais pré-coché (une seule option sélectionnée) ;
   matrice du scénario hors course (cause externe avec mesure hors seuil, « autre » + résultats
   à compléter, campagne retenue par un essai à clarifier).
   Lancé seul :  node scripts/test_lot1_essais.js
   Lancé aussi par build_harness.py (porteLot14176).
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
  if (cond) { ok++; console.log('  ok  lot1 : ' + nom); }
  else { echecs++; console.log('  ECHEC lot1 : ' + nom + (detail !== undefined ? ' — ' + detail : '')); }
}

/* Mock IndexedDB en mémoire, fidèle aux appels de spk_pj (identique au script Lot 0) */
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

/* DOM factice enrichi : un élément dont on pose innerHTML « contient » les balises parsées
   (id, data-*, value, selected, hidden, disabled) — de quoi piloter le VRAI panneau d'état
   (renderCloturePanel) : clics sur les boutons segmentés, choix de liste, validation. */
function creerContexte(hostname) {
  const ls = new Map();
  const idb = creerIndexedDBMock();
  const fetchCalls = [];
  const noop = () => {};
  const parses = [];       // éléments nés d'un innerHTML (le plus récent en dernier)
  const els = new Map();   // éléments persistants demandés par id
  const attrsDe = txt => {
    const a = {};
    const re = /([a-zA-Z_][\w:-]*)(?:\s*=\s*"([^"]*)")?/g;
    let m;
    while ((m = re.exec(txt || ''))) a[m[1]] = m[2] === undefined ? '' : m[2];
    return a;
  };
  function fakeEl(tagOuId) {
    const attrs = {};
    const e = {
      tagName: tagOuId || 'div', id: tagOuId || '', attrs, enfants: [], listeners: {}, options: null,
      textContent: '', checked: false, disabled: false, hidden: false, _value: undefined, _html: '',
      style: { setProperty: noop, removeProperty: noop }, dataset: {}, children: [], className: '',
      classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
      appendChild: noop, removeChild: noop, insertAdjacentHTML: noop,
      focus: noop, blur: noop, select: noop, closest: () => null,
      getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }),
      getClientRects: () => [],
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
      hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k); },
      removeAttribute(k) { delete attrs[k]; }
    };
    e.addEventListener = (ev, fn) => { (e.listeners[ev] = e.listeners[ev] || []).push(fn); };
    e.removeEventListener = noop;
    e.dispatch = ev => (e.listeners[ev] || []).slice().forEach(fn => fn({ type: ev, target: e, currentTarget: e, preventDefault: noop, stopPropagation: noop }));
    e.click = () => e.dispatch('click');
    e.querySelectorAll = sel => (e.enfants || []).filter(x => matche(x, sel));
    e.querySelector = sel => e.querySelectorAll(sel)[0] || null;
    Object.defineProperty(e, 'innerHTML', {
      get() { return e._html; },
      set(fragment) { e._html = String(fragment); e.enfants = parserFragment(e._html); }
    });
    Object.defineProperty(e, 'value', {
      get() { return e._value !== undefined ? e._value : (attrs.value !== undefined ? attrs.value : ''); },
      set(v) { e._value = String(v); }
    });
    return e;
  }
  function matche(e, sel) {
    sel = String(sel).trim();
    let m;
    if ((m = sel.match(/^#([\w-]+)$/))) return e.attrs.id === m[1];
    if ((m = sel.match(/^\.([\w-]+)$/))) return String(e.attrs.class || '').split(/\s+/).includes(m[1]);
    if ((m = sel.match(/^\[([\w-]+)\]$/))) return Object.prototype.hasOwnProperty.call(e.attrs, m[1]);
    if ((m = sel.match(/^\[([\w-]+)="([^"]*)"\]$/))) return e.attrs[m[1]] === m[2];
    return false;
  }
  function parserFragment(fragment) {
    const out = [];
    const re = /<([a-zA-Z][\w:-]*)((?:\s+[a-zA-Z_][\w:-]*(?:\s*=\s*"[^"]*")?)*)\s*\/?>/g;
    let m;
    while ((m = re.exec(fragment))) {
      const attrs = attrsDe(m[2]);
      const e = fakeEl(m[1]);
      Object.assign(e.attrs, attrs);   // dans l'objet même : les accesseurs de l'élément le lisent
      e.id = attrs.id || '';
      e.hidden = 'hidden' in attrs;
      e.disabled = 'disabled' in attrs;
      if ('value' in attrs) e._value = attrs.value;
      parses.push(e);
      out.push(e);
    }
    // <select> : comme dans un navigateur, la valeur est l'option sélectionnée — si plusieurs
    // portent `selected`, c'est la DERNIÈRE qui gagne (un select simple) ; sinon la première.
    // Un mutant qui pré-coche une option derrière le marqueur devient donc visible.
    const selRe = /<select\b([^>]*)>([\s\S]*?)<\/select>/g;
    while ((m = selRe.exec(fragment))) {
      const id = attrsDe(m[1]).id;
      const cible = out.find(x => x.tagName === 'select' && x.attrs.id === id);
      if (!cible) continue;
      const opts = [...m[2].matchAll(/<option\b([^>]*)>([^<]*)<\/option>/g)].map(o => attrsDe(o[1]));
      const sels = opts.filter(o => 'selected' in o);
      cible.options = opts;
      cible.selectedOptions = sels;
      cible._value = sels.length ? sels[sels.length - 1].value : (opts.length ? opts[0].value : '');
    }
    return out;
  }
  const dernierParsé = id => { for (let i = parses.length - 1; i >= 0; i--) if (parses[i].attrs.id === id) return parses[i]; return null; };
  const document = {
    getElementById(id) {
      if (els.has(id)) return els.get(id);
      const trouve = dernierParsé(id);
      if (trouve) return trouve;
      const e = fakeEl(id);
      els.set(id, e);
      return e;
    },
    querySelector: sel => parses.filter(x => matche(x, sel)).pop() || fakeEl('q'),
    querySelectorAll: sel => parses.filter(x => matche(x, sel)),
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
  // Exécute les scripts principaux sauf le bloc SW final — le VRAI code de l'outil
  for (let i = 0; i < scripts.length; i++) {
    if (scripts[i].indexOf('navigator.serviceWorker.register') !== -1) continue;
    vm.runInContext(scripts[i], ctx, { filename: 'bilan_economique.html#script-' + i });
  }
  return { ctx, ls, idb, fetchCalls, ev: code => vm.runInContext(code, ctx) };
}

/* ── le jeu synthétique : un OP, un scénario de production et trois scénarios d'essai ──
   s_lot1  (charnière 80)  : un essai par situation — terminé à résultats à compléter, terminé
                             conforme, tenue partielle, interrompu pour brut, en cours, et deux
                             ANCIENS essais (clôture « autre », fin renseignée sans situation) ;
   s_lot1b (charnière 120) : l'essai du panneau (terminer / interrompre) ;
   s_casse (charnière 80)  : la casse historique (clôturée « casse » avant sa charnière). */
const MONTER = `
  var scBase, scLot1, scLot1b, scCasse, scMatis;
  var mkPrel = (id, piece, batt, logementId) => ({ id, piece: String(piece), batt: (batt === null || batt === undefined) ? '' : String(batt), battD: '', battG: '', logementId: logementId || 'lg1', pointMesure: '', usure: '' });
  var mkEssai = (sc, id, titre, extra, prels) => Object.assign({ id, titre, date: '2026-11-20', equipe: 'Matin', operateur: 'Matis',
    observations: '', conclusion: '', but: '', maturiteBruts: '',
    params: { logements: snapshotLogements(sc) }, marposs: { debut: '', fin: '', releves: [] }, photos: [],
    prelevements: prels || [], modifieLe: '2026-11-20T10:00:00.000Z' }, extra || {});
  var mkSc = (spec) => { const sc = normalizeScenario(Object.assign({ baseline: false, statut: 'essai', essais: [], scrapLog: [] }, spec));
    sc.essais = (spec.essais || []).map(e => mkEssai(sc, e.id, e.titre, e.extra, e.prels)); return sc; };
  scBase = normalizeScenario({ id: 's_base', name: 'Production', baseline: true, statut: 'serie',
    outils: [{ id: 'tb', numero: 'T520', logements: [{ id: 'lgb', nom: 'D1', prix: 10, aretes: 8, charniere: 100 }] }], essais: [], scrapLog: [] });
  scLot1 = mkSc({ id: 's_lot1', name: 'DV356 OP40 — Lot 1',
    outils: [{ id: 't1', numero: 'T521', logements: [{ id: 'lg1', nom: 'D1', ref: 'SL506', vc: 1500, f: 0.35, charniere: 80 }] }],
    essais: [
      { id: 'e_term', titre: 'Terminé à 50', extra: { situation: 'termine', resultats: 'a_completer' }, prels: [mkPrel('p1', 25, 0.05), mkPrel('p2', 50, 0.05)] },
      { id: 'e_partiel', titre: 'Tenue partielle', extra: { situation: 'termine', resultats: 'complets', conclusionTech: 'conforme_partiel', reserves: 'Bruts frais J12' }, prels: [mkPrel('p3', 50, 0.05)] },
      { id: 'e_ok', titre: 'Terminé conforme', extra: { situation: 'termine', resultats: 'complets', conclusionTech: 'conforme_cible' }, prels: [mkPrel('p4', 80, 0.05)] },
      { id: 'e_brut', titre: 'Interrompu brut', extra: { situation: 'interrompu', motifInterruption: 'brut', detailInterruption: 'Éclat de brut à la pièce 30', dateInterruption: '2026-11-21' }, prels: [mkPrel('p5', 30, 0.05)] },
      { id: 'e_encours', titre: 'En cours', extra: { situation: 'en_cours' }, prels: [mkPrel('p6', 25, 0.05)] },
      { id: 'e_leg_autre', titre: 'Ancien arrêt autre', extra: { cloture: { motif: 'autre', date: '2026-11-20', detail: 'Talon' }, observations: "Observation d'origine", conclusion: '' }, prels: [mkPrel('p7', 40, 0.05)] },
      { id: 'e_leg_fin', titre: 'Ancienne fin renseignée', extra: { dateFin: '2026-11-18', conclusion: 'Conclusion rédigée à lépoque' }, prels: [mkPrel('p8', 20, 0.05), mkPrel('p9', 40, 0.05)] }
    ] });
  scLot1b = mkSc({ id: 's_lot1b', name: 'Panneau — charnière 120',
    outils: [{ id: 't1b', numero: 'T522', logements: [{ id: 'lg1b', nom: 'D2', ref: 'SL500', vc: 975, f: 0.3, charniere: 120 }] }],
    essais: [{ id: 'e_panel', titre: 'Essai du panneau', extra: { situation: 'en_cours' }, prels: [mkPrel('pb1', 30, 0.05, 'lg1b'), mkPrel('pb2', 60, 0.05, 'lg1b')] }] });
  scCasse = mkSc({ id: 's_casse', name: 'Casse historique',
    outils: [{ id: 'tc', numero: 'T523', logements: [{ id: 'lgc', nom: 'D3', ref: 'KY3500', vc: 650, f: 0.35, charniere: 80 }] }],
    essais: [{ id: 'e_casse', titre: 'Casse p30', extra: { cloture: { motif: 'casse', detail: 'éclat arête p30', date: '2026-10-21' } }, prels: [mkPrel('pc1', 30, 0.05, 'lgc')] }] });
  lignes = [normalizeLigne({ id: 'l1', nom: 'EMAG 2', coutHoraire: '50',
    references: [{ id: 'r1', nom: 'DV356x26 RPI', productionAnnuelle: '6000',
      ops: [{ id: 'o40', nom: 'OP40', ordre: 40, config: {}, scenarios: [scBase, scLot1, scLot1b, scCasse] }] }] })];
  specsUsine = normaliserSpecsUsine({ battement: 0.045, ve: 0.012 });
  auteurNom = 'Benjamin';
  data = lignes[0].references[0].ops[0].scenarios; activeLigneId = 'l1'; activeReferenceId = 'r1'; activeOpId = 'o40'; activeId = 's_lot1';
  // l'arbre normalisé porte ses PROPRES copies : les scénarios et essais vivants sont ceux de l'arbre
  scBase = data.find(s => s.id === 's_base'); scLot1 = data.find(s => s.id === 's_lot1'); scLot1b = data.find(s => s.id === 's_lot1b'); scCasse = data.find(s => s.id === 's_casse');
  render = () => { globalThis.__rendus = (globalThis.__rendus || 0) + 1; };
`;

/* l'empreinte des trois dimensions de TOUS les essais de l'arbre (voyage identique ou non) */
const EMPREINTE = `JSON.stringify(lignes.flatMap(l => l.references.flatMap(r => r.ops.flatMap(o => o.scenarios.flatMap(sc => (sc.essais || []).map(e => {
  const et = essaiEtatResolve(sc, e);
  return [l.id, o.id, sc.id, e.id, e.titre, et.situation, et.resultats, et.conclusionTech, et.reserves, et.motifInterruption, et.detailInterruption, et.dateInterruption,
    e.cloture === undefined ? 'absent' : JSON.stringify(e.cloture), e.origineLegacy === undefined ? 'absent' : JSON.stringify(e.origineLegacy),
    e.clarification === undefined ? 'absent' : JSON.stringify(e.clarification), e.dateFin, (e.prelevements || []).length,
    essaiStats(sc, e).status, essaiStats(sc, e).tenueTexte];
}))))))`;

(async () => {
  /* l'outil réel, monté une première fois (tous les scripts du fichier, sauf le bloc du service worker) */
  const C = creerContexte('suivi-optimisation-projet.surge.sh');
  const { ev } = C;

  /* ═══ 0. Le fichier : plus aucune case « aligner la charnière », plus aucune réécriture ═══ */
  {
    t('le fichier ne contient plus aucune case clotureAjuster', html.indexOf('clotureAjuster') === -1);
    const src = /function renderCloturePanel\(\)\{[\s\S]*?\r?\n\}\r?\n/.exec(html);
    t('renderCloturePanel n\'assigne jamais une charnière (sc.outils[].logements[].charniere ni essai.params.logements[].charniere)',
      !!src && !/\.charniere\s*=[^=]/.test(src[0]) && !/delete\s+[^;]*cloture/.test(src[0]),
      src ? 'source trouvée' : 'fonction introuvable');
    const familles = ev('[MOTIFS_INTERRUPTION_TECHNIQUE.join(","), MOTIFS_INTERRUPTION_EXTERNE.join(","), MOTIFS_ARRET.map(x => x[0]).join(",")]');
    t('les motifs d\'interruption sont en deux familles : techniques (casse, hors tolérance, usure, casse insert) et externes (brut, machine, planning, outillage) — aucun doublon, « autre » à part',
      familles[0] === 'casse,horsTolerance,usure_prematuree,casse_insert' && familles[1] === 'brut,machine,planning,outillage_autre'
      && familles[2] === 'casse,horsTolerance,usure_prematuree,casse_insert,brut,machine,planning,outillage_autre,autre', familles.join(' | '));
  }

  /* ═══ 1 & 2. Fin normale avec mesures partielles : ni motif demandé, ni motif enregistré ═══ */
  ev(MONTER);
  {
    const r = ev(`(() => {
      const es = scLot1.essais.find(e => e.id === 'e_term'), st = essaiStats(scLot1, es);
      const rep = dernierEssaiEnCours();
      return { situation: st.situation, resultats: st.resultats, status: st.status, motif: st.motifInterruption, estTermine: st.estTermine,
        aCloture: Object.prototype.hasOwnProperty.call(es, 'cloture'),
        bandeau: rep ? rep.essaiId : null,
        carte: essaiCardHTML(scLot1, es, true), rapport: essaiRapportHTML(scLot1, es, []),
        bouton: (essaiCardHTML(scLot1, es, true).match(/essai-cloture[^>]*>([^<]*)</) || [])[1],
        raison: st.raison, libelle: st.libelleStatut };
    })()`);
    t('fin normale, mesures partielles → situation "termine", resultats "a_completer", statut "a_completer", estTermine',
      r.situation === 'termine' && r.resultats === 'a_completer' && r.status === 'a_completer' && r.estTermine === true,
      JSON.stringify([r.situation, r.resultats, r.status, r.estTermine]));
    t('fin normale : motifInterruption vide, aucune clôture injectée, aucune fausse casse',
      r.motif === '' && r.aCloture === false, JSON.stringify([r.motif, r.aCloture]));
    t('fin normale : l\'essai sort du bandeau de reprise (dernierEssaiEnCours ne le propose plus)',
      r.bandeau !== 'e_term', 'bandeau=' + r.bandeau);
    t('essaiCardHTML affiche « Terminé » et « Résultats à compléter »',
      />Terminé</.test(r.carte) && />Résultats à compléter</.test(r.carte) && /Terminé · résultats à compléter/.test(r.carte)
      && /au moins 50 pièces/.test(r.carte) && /Dernière mesurée : <b>50<\/b>/.test(r.carte) && /1re hors seuil : <b>aucune<\/b>/.test(r.carte));
    t('essaiRapportHTML affiche « Terminé » et « Résultats à compléter »',
      /Terminé/.test(r.rapport) && /Résultats à compléter/.test(r.rapport) && /résultats à compléter/.test(r.rapport));
    t('le bouton d\'état dit « Terminé · à compléter » (plus « ⏹ Clôturer »)',
      r.bouton === '✓ Terminé · à compléter', r.bouton);

    const s = ev('(() => { const st = scenarioStats(scLot1); return [st.validCount, st.badCount, st.arreteCount, st.termineCount]; })()');
    t('scenarioStats : le terminé à compléter ne compte ni comme validé 5×, ni comme échec (compté à part) — 1 valide, 0 non conforme, 2 arrêtés, 3 terminés à compléter',
      JSON.stringify(s) === JSON.stringify([1, 0, 2, 3]), JSON.stringify(s));
  }

  /* ═══ 3. Terminer / interrompre par le VRAI panneau : la charnière cible reste intacte ═══ */
  {
    const pan = C.ctx.document.getElementById('cloturePanel');
    pan.hidden = false;
    ev(`clotureCtx = { scId: 's_lot1b', essaiId: 'e_panel' }; renderCloturePanel();`);
    let h = pan.innerHTML;
    t('panneau : aucun champ clotureAjuster, le rappel « charnière cible conservée intacte » est affiché',
      h.indexOf('clotureAjuster') === -1 && /charnière cible du scénario et des conditions d'essai reste conservée intacte/.test(h));
    t('panneau : 3 choix de situation, 2 choix de résultats, bloc d\'interruption replié, conclusion et réserves',
      pan.querySelectorAll('[data-etat-situation]').length === 3 && pan.querySelectorAll('[data-etat-resultats]').length === 2
      && /id="etatInterruption"[^>]*hidden/.test(h) && /id="etatConclusion"/.test(h) && /id="etatReserves"/.test(h));
    t('panneau : « Terminé » dit « fin normale — aucun motif d\'incident requis »', /Fin normale — aucun motif d'incident requis/.test(h));
    pan.querySelector('[data-etat-situation="termine"]').click();
    t('panneau : « Terminé » proposé, la suggestion « Résultats à compléter » est visible et enfoncée (jamais écrite avant validation)',
      pan.querySelector('[data-etat-resultats="a_completer"]').getAttribute('aria-pressed') === 'true'
      && !/Précisez la disponibilité/.test(C.ctx.document.getElementById('etatSuggestion').textContent)
      && ev('scLot1b.essais[0].situation') === 'en_cours');
    pan.querySelector('[data-etat-resultats="a_completer"]').click();
    C.ctx.document.getElementById('etatReserves').value = 'Sous réserve des mesures Marposs';
    C.ctx.document.getElementById('etatGo').click();
    const apres = ev(`(() => { const es = scLot1b.essais[0], st = essaiStats(scLot1b, es);
      return { situation: es.situation, resultats: es.resultats, reserves: es.reserves, motif: es.motifInterruption, aCloture: Object.prototype.hasOwnProperty.call(es, 'cloture'),
        chSc: scLot1b.outils[0].logements[0].charniere, chEssai: es.params.logements[0].charniere, status: st.status, rendus: globalThis.__rendus }; })()`);
    t('terminer par le panneau : situation "termine" + "a_completer" + réserves, zéro motif, zéro clôture, statut "a_completer"',
      apres.situation === 'termine' && apres.resultats === 'a_completer' && apres.reserves === 'Sous réserve des mesures Marposs'
      && apres.motif === '' && apres.aCloture === false && apres.status === 'a_completer', JSON.stringify(apres));
    t('terminer par le panneau : la charnière cible reste 120 sur le scénario ET sur les conditions d\'essai',
      apres.chSc === 120 && apres.chEssai === 120, JSON.stringify([apres.chSc, apres.chEssai]));
    t('terminer par le panneau : un essai non ambigu ne reçoit ni archive ni clarification', ev('[scLot1b.essais[0].origineLegacy, scLot1b.essais[0].clarification].join("/")') === '/');

    // interruption rapide pour défaut de brut : rien n'est pré-coché, la validation est bloquée tant que le motif manque
    ev(`clotureCtx = { scId: 's_lot1b', essaiId: 'e_panel' }; renderCloturePanel();`);
    h = pan.innerHTML;
    t('panneau rouvert : « Terminé » est enfoncé, le bloc d\'interruption est replié',
      pan.querySelector('[data-etat-situation="termine"]').getAttribute('aria-pressed') === 'true' && /id="etatInterruption"[^>]*hidden/.test(h));
    pan.querySelector('[data-etat-situation="interrompu"]').click();
    const go = C.ctx.document.getElementById('etatGo');
    t('panneau : « Interrompu » déplie le motif ; AUCUN motif n\'est pré-coché et la validation est bloquée',
      C.ctx.document.getElementById('etatInterruption').hidden === false && C.ctx.document.getElementById('etatMotif').value === '' && go.disabled === true);
    /* (fix1) le faux <select> est fidèle à un navigateur : plusieurs options « selected » → la
       dernière gagne. Une pré-sélection cachée derrière le marqueur ne passe donc plus. */
    const selMotif0 = C.ctx.document.getElementById('etatMotif');
    const nMotifs = ev('MOTIFS_ARRET.length');
    t('panneau : le motif n\'est JAMAIS pré-coché — UNE seule option sélectionnée dans #etatMotif, le marqueur « — choisir le motif — », devant la liste complète (' + nMotifs + ' motifs)',
      (selMotif0.selectedOptions || []).length === 1 && selMotif0.selectedOptions[0].value === ''
      && selMotif0.options.length === 1 + nMotifs, JSON.stringify([(selMotif0.selectedOptions || []).map(o => o.value), selMotif0.options && selMotif0.options.length]));
    go.click();
    t('panneau : valider une interruption sans motif n\'écrit rien (l\'essai reste terminé)', ev('scLot1b.essais[0].situation') === 'termine');
    const motif = C.ctx.document.getElementById('etatMotif');
    motif.value = 'brut'; motif.dispatch('change');
    C.ctx.document.getElementById('etatDetail').value = 'Défaut de brut';
    C.ctx.document.getElementById('etatGo').click();
    const inter = ev(`(() => { const es = scLot1b.essais[0], st = essaiStats(scLot1b, es);
      return { situation: es.situation, motif: es.motifInterruption, detail: es.detailInterruption, status: st.status, raison: st.raison,
        chSc: scLot1b.outils[0].logements[0].charniere, chEssai: es.params.logements[0].charniere,
        rapport: essaiRapportHTML(scLot1b, es, []), horsCourse: scenarioEchec(scLot1b), borne: charniereReelle(scLot1b, 'lg1b').borneInf }; })()`);
    t('interrompre pour brut : motif "brut" (jamais déformé en casse), statut "arrete", raison et rapport disent le brut',
      inter.situation === 'interrompu' && inter.motif === 'brut' && inter.detail === 'Défaut de brut' && inter.status === 'arrete'
      && /brut/i.test(inter.raison) && /Problème de brut/.test(inter.rapport) && !/Casse/.test(inter.raison),
      JSON.stringify([inter.situation, inter.motif, inter.status, inter.raison]));
    t('interrompre pour brut : la charnière cible reste 120, le scénario n\'est PAS hors course, la vie observée reste une borne inférieure',
      inter.chSc === 120 && inter.chEssai === 120 && inter.horsCourse === null && inter.borne === true, JSON.stringify([inter.chSc, inter.chEssai, inter.horsCourse, inter.borne]));
    /* (fix1) panneau rouvert sur l'essai interrompu : le motif enregistré est la SEULE option
       sélectionnée (jamais deux), la conclusion aussi — et l'aperçu montre la date d'arrêt. */
    ev(`clotureCtx = { scId: 's_lot1b', essaiId: 'e_panel' }; renderCloturePanel();`);
    const selMotif1 = C.ctx.document.getElementById('etatMotif'), selConcl1 = C.ctx.document.getElementById('etatConclusion');
    t('panneau rouvert sur un essai interrompu : le motif enregistré (« brut ») est l\'unique option sélectionnée, la conclusion de même — aucune pré-sélection ajoutée',
      selMotif1.value === 'brut' && (selMotif1.selectedOptions || []).length === 1 && selMotif1.selectedOptions[0].value === 'brut'
      && selConcl1.value === '' && (selConcl1.selectedOptions || []).length === 1,
      JSON.stringify([selMotif1.value, (selMotif1.selectedOptions || []).map(o => o.value), selConcl1.value, (selConcl1.selectedOptions || []).map(o => o.value)]));
    const auj = ev('new Date().toISOString().slice(0, 10)'), aujFr = auj.split('-').reverse().join('/');
    const dateInter1 = C.ctx.document.getElementById('etatDateInter').value;
    t('panneau rouvert : la date d\'interruption enregistrée (le jour de l\'arrêt) est relue telle quelle, et l\'aperçu du statut dit « Arrêté — … le JJ/MM/AAAA »',
      dateInter1 === auj && /Arrêté — Problème de brut \(éclat, maturité…\) le \d{2}\/\d{2}\/\d{4} · Défaut de brut/.test(C.ctx.document.getElementById('etatApercu').innerHTML)
      && C.ctx.document.getElementById('etatApercu').innerHTML.indexOf('le ' + aujFr + ' ') > -1,
      JSON.stringify([dateInter1, auj, C.ctx.document.getElementById('etatApercu').innerHTML]));
    // la date d'arrêt saisie dans le panneau est dite en direct par l'aperçu (pas seulement la date enregistrée)
    const champDate = C.ctx.document.getElementById('etatDateInter');
    champDate.value = '2026-11-25'; champDate.dispatch('input');
    t('panneau : changer la « Date d\'interruption » met l\'aperçu à jour — « Arrêté — Problème de brut (éclat, maturité…) le 25/11/2026 · Défaut de brut »',
      /Arrêté — Problème de brut \(éclat, maturité…\) le 25\/11\/2026 · Défaut de brut/.test(C.ctx.document.getElementById('etatApercu').innerHTML),
      C.ctx.document.getElementById('etatApercu').innerHTML.replace(/<[^>]+>/g, '|'));
  }

  /* ═══ 4 & 5. Les trois repères, et la restitution bornée ═══ */
  {
    const r = ev(`(() => {
      const sc = { id: 'x', outils: [{ id: 't', logements: [{ id: 'lgA' }, { id: 'lgB' }, { id: 'lgX', suiviTolerance: false }] }], emag1: false, battActif: true, limitOverride: false };
      const E = (rows) => ({ id: 'e', prelevements: rows });
      const R = (rows, lg) => essaiReperesLogement(sc, E(rows), lg);
      const n = x => [x.dernierePieceMesuree, x.dernierePieceConforme, x.premierePieceHorsSeuil];
      const P = (id, piece, batt, logementId) => ({ id, piece: String(piece), batt: batt === null ? '' : String(batt), logementId: logementId || '' });
      const a = R([P('a1', 20, 0.05), P('a2', 40, 0.05), P('a3', 50, 0.15)]);
      const b = R([P('b1', 30, 0.05), P('b2', 50, 0.05), P('b3', 60, null)]);
      const c = R([P('c1', 20, 0.15), P('c2', 40, 0.05), P('c3', 60, 0.05)]);
      const d = R([P('d1', 20, 0.05), P('d2', 40, 0.15), P('d3', 60, 0.05)]);
      const e = R([P('e1', 10, 0.15), P('e2', 20, 0.05), P('e3', 30, 0.15)]);
      const f = R([]);
      const g = R([P('g1', 20, 0.05, 'lgA'), P('g2', 40, 0.05, 'lgA'), P('g3', 20, 0.05, 'lgB'), P('g4', 30, 0.15, 'lgB'), P('g5', 50, 0.05, 'lgB')]);
      const x = R([P('x1', 20, '', 'lgX'), P('x2', 60, '', 'lgX')], 'lgX');
      const T = rows => essaiTenueTexte(sc, E(rows));
      return { a: n(a), b: n(b), c: n(c), d: n(d), e: n(e), f: n(f),
        gA: n(essaiReperesLogement(sc, E([P('g1', 20, 0.05, 'lgA'), P('g2', 40, 0.05, 'lgA'), P('g3', 20, 0.05, 'lgB'), P('g4', 30, 0.15, 'lgB'), P('g5', 50, 0.05, 'lgB')]), 'lgA')),
        gB: n(essaiReperesLogement(sc, E([P('g1', 20, 0.05, 'lgA'), P('g2', 40, 0.05, 'lgA'), P('g3', 20, 0.05, 'lgB'), P('g4', 30, 0.15, 'lgB'), P('g5', 50, 0.05, 'lgB')]), 'lgB')),
        g: n(g), x: n(x),
        tb: T([P('b1', 30, 0.05), P('b2', 50, 0.05), P('b3', 60, null)]), tf: T([P('f1', 20, 0.05), P('f2', 25, 0.05), P('f3', 30, 0.05)]),
        td: T([P('d1', 20, 0.05), P('d2', 40, 0.15), P('d3', 60, 0.05)]), tc: T([P('c1', 20, 0.15), P('c2', 40, 0.05), P('c3', 60, 0.05)]),
        tvide: T([]) };
    })()`);
    const J = JSON.stringify;
    t('repères : 20 OK, 40 OK, 50 hors seuil → mesurée 50 / conforme 40 / 1re hors seuil 50', J(r.a) === J([50, 40, 50]), J(r.a));
    t('repères : 30 OK, 50 OK, 60 sans valeur → mesurée 60 / conforme 50 / aucune hors seuil', J(r.b) === J([60, 50, null]), J(r.b));
    t('repères : hors seuil dès 20 puis des OK → la dernière conforme reste inconnue (null), 1re hors seuil 20', J(r.c) === J([60, null, 20]), J(r.c));
    t('repères : OK à 20, hors seuil à 40, OK à 60 → conforme 20 (une cote retombée ne répare pas la tenue)', J(r.d) === J([60, 20, 40]), J(r.d));
    t('repères : plusieurs sorties de seuil → la plus petite pièce (10), aucune conforme avant', J(r.e) === J([30, null, 10]), J(r.e));
    t('repères : rien de mesuré → tout à null', J(r.f) === J([null, null, null]), J(r.f));
    t('repères par logement : T·A = 40/40/null et T·B = 50/20/30 (le flux de chaque logement reste le sien)', J(r.gA) === J([40, 40, null]) && J(r.gB) === J([50, 20, 30]), J([r.gA, r.gB]));
    t('repères : un logement « charnière seule » compte comme mesuré, jamais comme conforme', J(r.x) === J([60, null, null]), J(r.x));
    t('restitution bornée : « Tenue conforme sur au moins 50 pièces » (jamais au-delà de la dernière conforme)', r.tb === 'Tenue conforme sur au moins 50 pièces', r.tb);
    t('restitution bornée : cible atteinte sans hors-seuil reste une borne (« au moins N »)', r.tf === 'Tenue conforme sur au moins 30 pièces', r.tf);
    t('restitution bornée : la distinction est dite — conforme jusqu\'à 20 · hors seuil dès 40 · mesuré jusqu\'à 60',
      r.td === "Conforme jusqu'à 20 pièces · Hors seuil dès la pièce 40 · mesuré jusqu'à 60 pièces", r.td);
    t('restitution bornée : sans conforme avant la sortie — « Hors seuil dès la pièce 20 »', r.tc === 'Hors seuil dès la pièce 20', r.tc);
    t('restitution bornée : aucune mesure → « Tenue conforme non mesurée »', r.tvide === 'Tenue conforme non mesurée', r.tvide);
    const jamais = ev(`(() => { const sc = scLot1, es = scLot1.essais.find(e => e.id === 'e_term');
      const txt = [essaiStats(sc, es).tenueTexte, essaiReperesTexte(essaiStats(sc, es)), essaiCardHTML(sc, es, true), essaiCardHTML(sc, es, false), essaiRapportHTML(sc, es, []), rapportValidationHTML(sc), memoireCSV()].join('\\n');
      return { sup: />\\s*\\d+\\s*pièces/.test(txt), plus: /plus de \\d+/.test(txt), auMoins: txt.indexOf('au moins 50 pièces') > -1, trois: txt.indexOf('1re pièce hors seuil : aucune') > -1 }; })()`);
    t('restitution bornée : aucun affichage n\'écrit « > N pièces » ni « plus de N » ; « au moins 50 pièces » et « 1re pièce hors seuil : aucune » sont lisibles partout',
      jamais.sup === false && jamais.plus === false && jamais.auMoins && jamais.trois, JSON.stringify(jamais));
    const lp = ev(`(() => { const st = essaiStats(scLot1, scLot1.essais.find(e => e.id === 'e_leg_autre')); const lp = st.logementProgress[0];
      return [lp.dernierePieceMesuree, lp.lastPiece, lp.lastPieceLog, lp.dernierePieceConforme, lp.premierePieceHorsSeuil, lp.tenueTexte, st.lastPiece, st.dernierePieceMesuree]; })()`);
    t('logementProgress et essaiStats portent les trois repères ; lastPiece / lastPieceLog restent des alias de dernierePieceMesuree',
      J(lp) === J([40, 40, 40, 40, null, 'Tenue conforme sur au moins 40 pièces', 40, 40]), J(lp));
  }

  /* ═══ 6. Anciens essais : lisibles, signalés « à clarifier », clarifiés sans perte ═══ */
  {
    const r = ev(`(() => {
      const autre = scLot1.essais.find(e => e.id === 'e_leg_autre'), fin = scLot1.essais.find(e => e.id === 'e_leg_fin');
      const stA = essaiStats(scLot1, autre), stF = essaiStats(scLot1, fin);
      const carte = essaiCardHTML(scLot1, autre, true);
      const chrono = planChronologieEssais().essais.find(x => x.id === 'e_leg_autre');
      const mem = memoireEssais().find(x => x.essaiId === 'e_leg_autre');
      return {
        ambA: stA.ambigue, raisonA: stA.ambiguite.raison, libelleA: stA.ambiguite.libelle, sitA: stA.situation, motifA: stA.motifInterruption,
        brutCloture: JSON.stringify(autre.cloture), brutObs: autre.observations, brutPrels: autre.prelevements.length,
        carteClar: /⚠ À clarifier/.test(carte), bouton: (carte.match(/essai-cloture[^>]*>([^<]*)</) || [])[1],
        rapportClar: /⚠ À clarifier/.test(essaiRapportHTML(scLot1, autre, [])),
        chronoAmb: chrono.ambigue, chronoMotif: chrono.motifLibelle, memSit: mem.situation, memAmb: mem.ambiguite, memArret: mem.arretMotif + '|' + mem.arretDetail,
        ambF: stF.ambigue, raisonF: stF.ambiguite.raison, sitF: stF.situation, statusF: stF.status,
        casse: (() => { const st = essaiStats(scCasse, scCasse.essais[0]); return [st.status, st.ambigue, JSON.stringify(scenarioEchec(scCasse)), charniereReelle(scCasse, 'lgc').borneInf]; })(),
        horsCourse: JSON.stringify(scenarioEchec(scLot1)), bruteBorne: charniereReelle(scLot1, 'lg1').borneInf
      }; })()`);
    t('ancien arrêt « autre » : lisible tel quel (clôture, observations, prélèvements intacts), lu « interrompu / autre », signalé ⚠ À clarifier',
      r.ambA === true && r.sitA === 'interrompu' && r.motifA === 'autre' && r.brutCloture === JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' })
      && r.brutObs === "Observation d'origine" && r.brutPrels === 1 && r.libelleA === '⚠ À clarifier' && /autre/i.test(r.raisonA), JSON.stringify(r));
    t('ancien arrêt « autre » : le badge et le bouton « ⚠ À clarifier » sont sur la fiche, le rapport, la chronologie et la mémoire',
      r.carteClar && r.bouton === '⚠ À clarifier' && r.rapportClar && r.chronoAmb === true && r.memSit === 'Interrompu' && /À clarifier/.test(r.memAmb), JSON.stringify([r.carteClar, r.bouton, r.rapportClar, r.chronoAmb, r.memSit]));
    t('ancien arrêt « autre » : la mémoire garde le détail d\'origine (« Talon ») sous « Arrêt »', r.memArret === 'Autre|Talon', r.memArret);
    t('ancienne fin renseignée sans situation, mesures partielles : lue « terminé », signalée ⚠ À clarifier, ni validée ni en échec',
      r.ambF === true && r.sitF === 'termine' && r.statusF === 'termine' && /mesures partielles/i.test(r.raisonF), JSON.stringify([r.ambF, r.sitF, r.statusF, r.raisonF]));
    t('casse historique : toujours « arrêté », jamais « à clarifier », scénario hors course, borne inférieure levée',
      J(r.casse) === J(['arrete', false, JSON.stringify(['essai « Casse p30 » arrêté avant sa charnière']), false]), J(r.casse));
    t('interruptions externes (brut) et fins normales ne mettent PAS le scénario hors course ; la vie observée reste une borne inférieure',
      r.horsCourse === 'null' && r.bruteBorne === true, JSON.stringify([r.horsCourse, r.bruteBorne]));

    // clarification par le VRAI panneau : terminé + résultats à compléter + réserves + note
    const pan = C.ctx.document.getElementById('cloturePanel');
    pan.hidden = false;
    ev(`clotureCtx = { scId: 's_lot1', essaiId: 'e_leg_autre' }; renderCloturePanel();`);
    t('panneau d\'un essai à clarifier : l\'encart rappelle les données d\'origine conservées et l\'archive sans perte',
      /Cet essai est à clarifier/.test(pan.innerHTML) && /ancienne clôture/.test(pan.innerHTML) && /archivé sur l'essai/.test(pan.innerHTML) && /id="etatNote"/.test(pan.innerHTML));
    pan.querySelector('[data-etat-situation="termine"]').click();
    C.ctx.document.getElementById('etatReserves').value = 'Sous réserve des mesures Marposs';
    C.ctx.document.getElementById('etatNote').value = 'En fait l\'essai était allé au bout du lot';
    C.ctx.document.getElementById('etatGo').click();
    const cl = ev(`(() => { const es = scLot1.essais.find(e => e.id === 'e_leg_autre'), st = essaiStats(scLot1, es);
      return { sit: es.situation, res: es.resultats, resv: es.reserves, motif: es.motifInterruption, dateFin: es.dateFin,
        cloture: JSON.stringify(es.cloture), origine: JSON.stringify(es.origineLegacy), obs: es.observations, prels: es.prelevements.length,
        clarif: es.clarification, ambigue: st.ambigue, status: st.status,
        chronoMotif: planChronologieEssais().essais.find(x => x.id === 'e_leg_autre').motifLibelle,
        dossierEncoreArrete: dossierVisite('').bloques.clotures.some(x => x.id === 'e_leg_autre'),
        carte: essaiCardHTML(scLot1, es, true), csv: memoireCSV(), mem: memoireEssais().find(x => x.essaiId === 'e_leg_autre') }; })()`);
    t('clarification : situation « termine » + résultats + réserves ; AUCUN motif d\'incident ne reste ou n\'apparaît',
      cl.sit === 'termine' && cl.res === 'a_completer' && cl.resv === 'Sous réserve des mesures Marposs' && cl.motif === '', JSON.stringify([cl.sit, cl.res, cl.motif]));
    t('clarification : la clôture d\'origine n\'est PAS supprimée (audit), sa copie est archivée dans origineLegacy, l\'archive ne bouge plus',
      cl.cloture === JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' })
      && JSON.parse(cl.origine).cloture && JSON.parse(cl.origine).cloture.detail === 'Talon' && JSON.parse(cl.origine).observations === "Observation d'origine"
      && cl.obs === "Observation d'origine" && cl.prels === 1, cl.origine);
    t('clarification : tracée { faitLe, par, note } ; l\'essai n\'est plus « à clarifier », statut « a_completer »',
      !!cl.clarif && !!cl.clarif.faitLe && cl.clarif.par === 'Benjamin' && /bout du lot/.test(cl.clarif.note) && cl.ambigue === false && cl.status === 'a_completer',
      JSON.stringify(cl.clarif));
    t('clarification : la fiche dit « Terminé · à compléter » sans ⚠, la chronologie et le dossier de visite ne le listent plus comme arrêté',
      /essai-cloture[^>]*>✓ Terminé · à compléter</.test(cl.carte) && !/status-badge aclarer/.test(cl.carte) && cl.chronoMotif === '' && cl.dossierEncoreArrete === false,
      JSON.stringify([cl.chronoMotif, cl.dossierEncoreArrete]));
    t('mémoire des essais : l\'origine archivée et la clarification restent lisibles (écran et CSV)',
      cl.mem.situation === 'Terminé' && cl.mem.resultats === 'À compléter' && cl.mem.conclusionTech === '' && /ancienne clôture : Autre/.test(cl.mem.origine)
      && /clarifié le/.test(cl.mem.clarification) && /Origine conservée;Clarification/.test(cl.csv) && /ancienne clôture : Autre/.test(cl.csv),
      JSON.stringify([cl.mem.situation, cl.mem.resultats, cl.mem.origine, cl.mem.clarification]));
    const rec = ev('(() => { const snaps = [{ label: "copie d\'avant", lignes: JSON.parse(JSON.stringify(lignes)) }]; return memoireTextesRetrouves(snaps).length; })()');
    t('mémoire : un texte conservé dans l\'archive d\'origine n\'est pas signalé comme « perdu »', rec === 0, 'retrouvés=' + rec);
  }

  /* ═══ 6b. (fix1) « Enregistrer » sans rien changer ne consomme pas « ⚠ À clarifier » ═══
     Reproduction de la relecture : panneau d'un ancien arrêt « autre » → « Enregistrer » sans
     rien modifier. Attendu : RIEN n'est écrit (ni situation, ni clarification, ni archive
     d'origine, ni date de modification) — l'essai reste « ⚠ À clarifier ». La clarification
     ne se pose que si l'état a réellement changé, ou si une note est saisie. */
  {
    const S = creerContexte('suivi-optimisation-projet.surge.sh');
    const e1 = S.ev;
    const D = S.ctx.document;
    e1(MONTER);
    e1(`var scFix; (() => {
      scFix = mkSc({ id: 's_fix', name: 'Anciens arrêts — à clarifier',
        outils: [{ id: 'tfx', numero: 'T524', logements: [{ id: 'lgx', nom: 'D4', ref: 'SL506', vc: 1500, f: 0.35, charniere: 80 }] }],
        essais: [
          { id: 'e_ht', titre: 'Hors tolérance sans mesure', extra: { cloture: { motif: 'horsTolerance', date: '2026-10-15' } }, prels: [mkPrel('x1', 30, 0.05, 'lgx')] },
          { id: 'e_autre_sd', titre: 'Autre sans date', extra: { cloture: { motif: 'autre', detail: 'Talon' } }, prels: [mkPrel('x2', 30, 0.05, 'lgx')] },
          { id: 'e_vieux', titre: 'Ancien essai en cours', extra: { date: '2026-11-10' }, prels: [mkPrel('x3', 30, 0.05, 'lgx'), mkPrel('x4', 50, 0.05, 'lgx')] } ] });
      // normalisé comme tout l'arbre (le snapshot complet des essais), puis rattaché à l'OP
      scFix = normalizeLigne({ id: 'lf', nom: 'F', references: [{ id: 'rf', nom: 'R', ops: [{ id: 'of', nom: 'OP40', scenarios: [scFix] }] }] }).references[0].ops[0].scenarios[0];
      lignes[0].references[0].ops[0].scenarios.push(scFix); })()`);
    const pan = D.getElementById('cloturePanel');
    pan.hidden = false;
    const VUE = (cible, id) => `(() => { const sc = ${cible}, es = sc.essais.find(e => e.id === '${id}'), st = essaiStats(sc, es);
      return { json: JSON.stringify(es), amb: st.ambigue, bouton: (essaiCardHTML(sc, es, true).match(/essai-cloture[^>]*>([^<]*)</) || [])[1], rendus: globalThis.__rendus || 0 }; })()`;
    const cas = [
      ['ancien arrêt « autre » (le cas DV356)', 'scLot1', 's_lot1', 'e_leg_autre'],
      ['ancien arrêt « hors tolérance » SANS mesure', 'scFix', 's_fix', 'e_ht'],
      ['ancien arrêt « autre » sans date', 'scFix', 's_fix', 'e_autre_sd'],
      ['ancienne fin renseignée sur des mesures partielles', 'scLot1', 's_lot1', 'e_leg_fin'],
      ['ancien essai en cours, rien à clarifier', 'scFix', 's_fix', 'e_vieux']
    ];
    const aperçus = [], dates = [];
    cas.forEach(([nom, cible, scId, id]) => {
      const avant = e1(VUE(cible, id));
      e1(`clotureCtx = { scId: '${scId}', essaiId: '${id}' }; renderCloturePanel();`);
      aperçus.push(D.getElementById('etatApercu').innerHTML);
      dates.push(D.getElementById('etatDateInter').value);
      D.getElementById('etatGo').click();       // « Enregistrer » sans rien toucher
      const apres = e1(VUE(cible, id));
      t('enregistrer à l\'identique — ' + nom + ' : rien n\'est écrit (ni situation, ni clarification, ni archive, ni date de modification), l\'écran n\'est pas re-rendu, l\'essai reste tel quel' + (id === 'e_vieux' ? '' : ' — « ⚠ À clarifier »'),
        avant.json === apres.json && apres.rendus === avant.rendus
          && apres.bouton === (id === 'e_vieux' ? '✓ Terminer…' : '⚠ À clarifier'),
        J({ avant: avant.json, apres: apres.json, bouton: apres.bouton }).slice(0, 400));
    });
    t('le panneau d\'un essai à clarifier le dit : aperçu « ⚠ À clarifier · Aucun changement : modifiez un choix ou saisissez une note pour le clarifier » ; rien de tel sur un essai ordinaire',
      aperçus.filter(h => /⚠ À clarifier/.test(h) && /Aucun changement : modifiez un choix ou saisissez une note/.test(h)).length === 4
      && !/⚠ À clarifier|Aucun changement/.test(aperçus[4]), J(aperçus.map(h => h.replace(/<[^>]+>/g, '|').slice(0, 90))));
    t('sans aucun geste, l\'aperçu montre l\'état ACTUEL de l\'essai, jamais l\'état qui aurait été écrit : l\'ancien arrêt « autre » y est « ⏹ Arrêté — Autre le 20/11/2026 · Talon », l\'ancienne fin renseignée n\'y porte pas encore « résultats à compléter »',
      /⏹ Arrêté — Autre le 20\/11\/2026 · Talon/.test(aperçus[0]) && !/résultats à compléter/.test(aperçus[3]) && !/Terminé ·/.test(aperçus[3]),
      J([aperçus[0].replace(/<[^>]+>/g, '|'), aperçus[3].replace(/<[^>]+>/g, '|')]));
    const auj = e1('new Date().toISOString().slice(0, 10)');
    t('dates proposées à l\'ouverture : un ancien arrêt garde la sienne (20/11, 15/10) ou rien s\'il n\'en a pas ; la date du jour n\'est proposée qu\'à un essai qui n\'était pas interrompu',
      J(dates) === J(['2026-11-20', '2026-10-15', '', auj, auj]), J([dates, auj]));
    t('ancien arrêt « autre » SANS date : aucune date n\'est inventée à l\'enregistrement à l\'identique',
      dates[2] === '' && e1("('dateInterruption' in scFix.essais.find(e => e.id === 'e_autre_sd'))") === false, J(dates));
    t('les données d\'origine sont intactes après les cinq enregistrements à l\'identique',
      e1("(() => { const a = scLot1.essais.find(e => e.id === 'e_leg_autre'), h = scFix.essais.find(e => e.id === 'e_ht'); return [JSON.stringify(a.cloture), ('situation' in a), ('clarification' in a), ('origineLegacy' in a), JSON.stringify(h.cloture), ('situation' in h), ('situation' in scFix.essais.find(e => e.id === 'e_vieux'))]; })()")
        .join(' | ') === [JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' }), false, false, false, JSON.stringify({ motif: 'horsTolerance', date: '2026-10-15' }), false, false].join(' | '));

    // une note de clarification saisie : c'est une clarification — tracée, origine archivée, signalement levé
    const rendusAvant = e1('globalThis.__rendus || 0');
    e1(`clotureCtx = { scId: 's_lot1', essaiId: 'e_leg_autre' }; renderCloturePanel();`);
    D.getElementById('etatNote').value = 'En fait l\'essai était allé au bout du lot';
    D.getElementById('etatNote').dispatch('input');
    t('une note de clarification saisie : l\'aperçu annonce l\'écriture (plus de « Aucun changement »)',
      !/Aucun changement/.test(D.getElementById('etatApercu').innerHTML), D.getElementById('etatApercu').innerHTML.replace(/<[^>]+>/g, '|'));
    D.getElementById('etatGo').click();
    const note = e1(`(() => { const es = scLot1.essais.find(e => e.id === 'e_leg_autre'), st = essaiStats(scLot1, es);
      return { sit: es.situation, motif: es.motifInterruption, detail: es.detailInterruption, note: es.clarification && es.clarification.note, par: es.clarification && es.clarification.par,
        orig: JSON.stringify(es.origineLegacy && es.origineLegacy.cloture), amb: st.ambigue, rendus: globalThis.__rendus, bouton: (essaiCardHTML(scLot1, es, true).match(/essai-cloture[^>]*>([^<]*)</) || [])[1] }; })()`);
    t('une note saisie seule trace la clarification { faitLe, par, note }, archive l\'origine et lève le signalement : l\'essai reste « interrompu / autre » (motif, précision, date conservés), bouton « ⏹ Interrompu »',
      note.sit === 'interrompu' && note.motif === 'autre' && note.detail === 'Talon' && note.note === 'En fait l\'essai était allé au bout du lot' && note.par === 'Benjamin'
      && JSON.parse(note.orig).detail === 'Talon' && note.amb === false && note.rendus === rendusAvant + 1 && note.bouton === '⏹ Interrompu', J(note));

    // l'ancienne fin renseignée : cliquer « Terminé » (déjà enfoncé) CONFIRME la suggestion
    e1(`clotureCtx = { scId: 's_lot1', essaiId: 'e_leg_fin' }; renderCloturePanel();`);
    pan.querySelector('[data-etat-situation="termine"]').click();
    D.getElementById('etatGo').click();
    const finC = e1(`(() => { const es = scLot1.essais.find(e => e.id === 'e_leg_fin'), st = essaiStats(scLot1, es);
      return [es.situation, es.resultats, es.dateFin, !!es.clarification, es.origineLegacy.dateFin, st.ambigue, st.status]; })()`);
    t('ancienne fin renseignée : cliquer « Terminé » (déjà enfoncé) confirme la suggestion — « terminé + résultats à compléter », date de fin d\'origine conservée, clarification tracée, plus de ⚠',
      J(finC) === J(['termine', 'a_completer', '2026-11-18', true, '2026-11-18', false, 'a_completer']), J(finC));

    // l'ancien « hors tolérance » sans mesure : un vrai changement d'état
    e1(`clotureCtx = { scId: 's_fix', essaiId: 'e_ht' }; renderCloturePanel();`);
    pan.querySelector('[data-etat-situation="termine"]').click();
    t('ancien « hors tolérance » sans mesure : « Terminé » pose la date du jour dans le champ « Date de fin »', D.getElementById('etatDateFin').value === auj, D.getElementById('etatDateFin').value);
    D.getElementById('etatGo').click();
    const ht = e1(`(() => { const es = scFix.essais.find(e => e.id === 'e_ht'), st = essaiStats(scFix, es);
      return [es.situation, es.resultats, es.motifInterruption, es.dateInterruption, es.dateFin, JSON.stringify(es.origineLegacy.cloture), JSON.stringify(es.cloture), st.ambigue, st.status, JSON.stringify(scenarioEchec(scFix))]; })()`);
    t('ancien « hors tolérance » sans mesure, clarifié en « terminé » : plus aucun motif d\'incident, date de fin du jour, clôture d\'origine conservée et archivée, plus de ⚠, scénario pas hors course',
      J(ht) === J(['termine', 'a_completer', '', '', auj, JSON.stringify({ motif: 'horsTolerance', date: '2026-10-15' }), JSON.stringify({ motif: 'horsTolerance', date: '2026-10-15' }), false, 'a_completer', 'null']), J(ht));

    // le modèle, sans panneau
    const pur = e1(`(() => {
      const sc = { id: 'p', outils: [{ id: 't', logements: [{ id: 'l', prix: 10, aretes: 8, charniere: 80 }] }] };
      const ancien = { id: 'e', titre: 'T', prelevements: [{ id: 'q1', piece: '30', batt: '0.05' }], cloture: { motif: 'autre', date: '2026-11-20', detail: 'Talon' } };
      const av = JSON.stringify(ancien);
      const meme = { situation: 'interrompu', motifInterruption: 'autre', detailInterruption: 'Talon', dateInterruption: '2026-11-20' };
      const r1 = clarifierEssaiLegacy(sc, ancien, Object.assign({}, meme));
      const r2 = clarifierEssaiLegacy(sc, ancien, Object.assign({}, meme, { note: '   ' }));
      const intact = JSON.stringify(ancien) === av;
      const r3 = clarifierEssaiLegacy(sc, ancien, Object.assign({}, meme, { note: 'vu avec Matis' }));
      const suggestion = { id: 's', titre: 'S', dateFin: '2026-11-18', prelevements: [{ id: 'q2', piece: '30', batt: '0.05' }] };
      const avS = JSON.stringify(suggestion);
      const r4 = clarifierEssaiLegacy(sc, suggestion, { situation: 'termine', resultats: 'a_completer', dateFin: '2026-11-18', resultatsSuggere: true });
      const intactS = JSON.stringify(suggestion) === avS;
      const r5 = clarifierEssaiLegacy(sc, suggestion, { situation: 'termine', resultats: 'a_completer', dateFin: '2026-11-18' });
      const v = essaiEtatVise(sc, { id: 'x', titre: 'X', situation: 'termine', resultats: 'complets', dateFin: '2026-11-20', prelevements: [] }, { situation: 'en_cours', dateFin: '2026-11-20' });
      return [r1, r2, intact, r3, ancien.clarification.note, !!ancien.origineLegacy, r4, intactS, r5, suggestion.resultats, suggestion.clarification.note === '',
        v.cible.dateFin, v.identique]; })()`);
    t('modèle : clarifierEssaiLegacy rend false SANS rien écrire quand l\'état est identique (note vide ou toute blanche) ; une note suffit à tracer ; la suggestion non confirmée n\'est pas un changement, confirmée elle l\'est',
      J(pur) === J([false, false, true, true, 'vu avec Matis', true, false, true, true, 'a_completer', true, '', false]), J(pur));
  }

  /* ═══ 6c. (fix1) Retour « En cours » : l'état neutre — plus de date de fin, plus de choix de résultats ═══
     Reproduction : « Terminé » + Enregistrer → rouvrir → « En cours » + Enregistrer. La 4.176.0
     gardait la date de fin (rapport d'essai « date → date de fin », fiche imprimée « Fin
     d'essai ») et le choix de résultats (l'essai repartait « ⚠ À clarifier »). */
  {
    const T = creerContexte('suivi-optimisation-projet.surge.sh');
    const et = T.ev;
    const DT = T.ctx.document;
    et(MONTER);
    const pan = DT.getElementById('cloturePanel');
    pan.hidden = false;
    const auj = et('new Date().toISOString().slice(0, 10)');
    const fr25 = et('new Date("2026-11-25T00:00").toLocaleDateString("fr-FR")');
    const ETAT = () => et(`(() => { const es = scLot1b.essais[0], st = essaiStats(scLot1b, es), rapport = essaiRapportHTML(scLot1b, es, []), fiche = essaiCardHTML(scLot1b, es, false);
      return { sit: es.situation, res: es.resultats, dateFin: es.dateFin, amb: st.ambigue, status: st.status,
        rapport: [/→ \\d{2}\\/\\d{2}\\/\\d{4}/.test(rapport), rapport.split(${J(fr25)}).length - 1],
        fiche: [/Fin d.essai/.test(fiche), fiche.indexOf('2026-11-25') > -1] }; })()`);
    const ouvrir = () => et(`clotureCtx = { scId: 's_lot1b', essaiId: 'e_panel' }; renderCloturePanel();`);
    ouvrir();
    pan.querySelector('[data-etat-situation="termine"]').click();
    pan.querySelector('[data-etat-resultats="complets"]').click();
    DT.getElementById('etatGo').click();
    const t1 = ETAT();
    t('retour « En cours » — départ : « Terminé » + « Résultats complets » + Enregistrer pose la date du jour',
      t1.sit === 'termine' && t1.res === 'complets' && t1.dateFin === auj, J(t1));
    // l'essai avait été terminé plus tôt : sa date de fin est une ancienne date (25/11)
    et('scLot1b.essais[0].dateFin = "2026-11-25"');
    const t2 = ETAT();
    t('retour « En cours » — tant que l\'essai est terminé, son ancienne date de fin se lit dans le rapport d\'essai (« … → 25/11/2026 ») et sur la fiche imprimée (« Fin d\'essai : 2026-11-25 »)',
      t2.rapport[0] === true && t2.rapport[1] >= 1 && t2.fiche[0] === true && t2.fiche[1] === true, J([t2, fr25]));
    ouvrir();
    const champ = DT.getElementById('etatDateFin');
    t('panneau rouvert sur l\'essai terminé : le champ « Date de fin » porte l\'ancienne date, « Résultats complets » est enfoncé',
      champ.value === '2026-11-25' && pan.querySelector('[data-etat-resultats="complets"]').getAttribute('aria-pressed') === 'true');
    pan.querySelector('[data-etat-situation="en_cours"]').click();
    t('choisir « En cours » vide le champ « Date de fin » et désenfonce les deux choix de résultats (état neutre)',
      champ.value === '' && pan.querySelector('[data-etat-resultats="complets"]').getAttribute('aria-pressed') === 'false'
      && pan.querySelector('[data-etat-resultats="a_completer"]').getAttribute('aria-pressed') === 'false'
      && /En cours — T522 D2 60\/120 p/.test(DT.getElementById('etatApercu').innerHTML), J([champ.value, DT.getElementById('etatApercu').innerHTML.replace(/<[^>]+>/g, '|')]));
    DT.getElementById('etatGo').click();
    const t3 = ETAT();
    t('retour « En cours » + Enregistrer : plus de date de fin ni de choix de résultats — essai « en cours », rien « à clarifier », aucune trace de l\'ancienne date dans le rapport d\'essai ni sur la fiche imprimée',
      t3.sit === 'en_cours' && t3.res === '' && t3.dateFin === '' && t3.amb === false && t3.status === 'pending'
      && J(t3.rapport) === J([false, 0]) && J(t3.fiche) === J([false, false]), J(t3));
    // re-terminer plus tard : une date fraîche se repose
    ouvrir();
    pan.querySelector('[data-etat-situation="termine"]').click();
    t('re-terminer plus tard : « Terminé » repose la date du jour (plus l\'ancienne date du 25/11)',
      DT.getElementById('etatDateFin').value === auj && auj !== '2026-11-25', J([DT.getElementById('etatDateFin').value, auj]));
    pan.querySelector('[data-etat-resultats="a_completer"]').click();
    DT.getElementById('etatGo').click();
    const t4 = ETAT();
    t('re-terminer + Enregistrer : « terminé + résultats à compléter », date de fin = date du jour, trace dans le rapport d\'essai',
      t4.sit === 'termine' && t4.res === 'a_completer' && t4.dateFin === auj && t4.rapport[0] === true, J(t4));
    // le modèle, sans panneau : un essai en cours ne porte jamais de date de fin
    const pur = et(`(() => {
      const sc = { id: 'p', outils: [{ id: 't', logements: [{ id: 'l', prix: 10, aretes: 8, charniere: 80 }] }] };
      const termine = { id: 'e', titre: 'T', situation: 'termine', resultats: 'complets', dateFin: '2026-11-20', prelevements: [{ id: 'q1', piece: '80', batt: '0.05' }] };
      const r1 = clarifierEssaiLegacy(sc, termine, { situation: 'en_cours', dateFin: '2026-11-20' });
      const residuel = { id: 'r', titre: 'R', situation: 'en_cours', dateFin: '2026-11-20', prelevements: [] };
      const r2 = clarifierEssaiLegacy(sc, residuel, { situation: 'en_cours', dateFin: '2026-11-20' });
      const v = essaiEtatVise(sc, { id: 'x', titre: 'X', situation: 'termine', resultats: 'complets', dateFin: '2026-11-20', prelevements: [] }, { situation: 'en_cours', dateFin: '2026-11-20' });
      const encoursPropre = { id: 'c', titre: 'C', situation: 'en_cours', prelevements: [] };
      return [r1, termine.dateFin, termine.resultats, r2, residuel.dateFin, v.cible.dateFin, v.identique,
        clarifierEssaiLegacy(sc, encoursPropre, { situation: 'en_cours', dateFin: '' }), ('dateFin' in encoursPropre)]; })()`);
    t('modèle : « en cours » posé par clarifierEssaiLegacy vide toujours la date de fin (même si l\'appelant en transmet une) ; un essai en cours déjà propre n\'est pas réécrit',
      J(pur) === J([true, '', 'complets', true, '', '', false, false, false]), J(pur));
  }

  /* ═══ 6d. (fix1) La date d'arrêt revient : raison, fiche, rapport d'essai, rapport de validation ═══
     La 4.175 affichait « Arrêté — Casse / éclat d'arête le 02/11/2026 · Hors tolérance » ; la
     4.176.0 avait perdu la date (fiche : seulement avec une précision ; rapports : plus du tout).
     Cas vu réel : EMAG 2, essai daté du 02/11, clôturé « hors tolérance » le 15/10. */
  {
    const U = creerContexte('suivi-optimisation-projet.surge.sh');
    const eu = U.ev;
    eu(MONTER);
    eu(`var scReel; (() => { scReel = mkSc({ id: 's_reel', name: 'DV356 OP40 — EMAG 2',
      outils: [{ id: 'tr', numero: 'T525', logements: [{ id: 'lgr', nom: 'D5', ref: 'SL500', vc: 975, f: 0.3, charniere: 80 }] }],
      essais: [{ id: 'e_reel', titre: 'Essai du 02/11', extra: { date: '2026-11-02', cloture: { motif: 'horsTolerance', date: '2026-10-15' } }, prels: [mkPrel('r1', 20, 0.05, 'lgr'), mkPrel('r2', 35, 0.15, 'lgr')] }] });
      scReel = normalizeLigne({ id: 'lr', nom: 'R', references: [{ id: 'rr', nom: 'R', ops: [{ id: 'or', nom: 'OP40', scenarios: [scReel] }] }] }).references[0].ops[0].scenarios[0];
      lignes[0].references[0].ops[0].scenarios.push(scReel); })()`);
    const r = eu(`(() => {
      const reel = scReel.essais[0], casse = scCasse.essais[0], brut = scLot1.essais.find(e => e.id === 'e_brut');
      const S = x => essaiStats(scCasse, x), B = x => essaiEtatBlocHTML(scCasse, x, S(x));
      const sansDate = { id: 'sd', titre: 'SD', situation: 'interrompu', motifInterruption: 'brut', prelevements: [{ id: 's1', piece: '30', batt: '0.05' }] };
      const dateSeule = { id: 'dsl', titre: 'DSL', situation: 'interrompu', motifInterruption: 'casse', dateInterruption: '2026-10-21', prelevements: [] };
      const dateEtHtml = { id: 'dh', titre: 'DH', situation: 'interrompu', motifInterruption: 'casse', dateInterruption: '2026-10-21', detailInterruption: 'éclat <b>p30</b>', prelevements: [] };
      const dateBizarre = Object.assign({}, sansDate, { dateInterruption: '15/10/2026' });
      const carte = essaiCardHTML(scReel, reel, true), rap = essaiRapportHTML(scReel, reel, []), val = rapportValidationHTML(scReel);
      const mem = memoireEssais().find(x => x.essaiId === 'e_reel');
      return {
        raisons: [essaiStats(scReel, reel).raison, essaiStats(scCasse, casse).raison, essaiStats(scLot1, brut).raison],
        badge: [essaiBadgeTexte(essaiStats(scReel, reel)), essaiStatutTexte(essaiStats(scReel, reel))],
        fiche: [carte.indexOf('⏹ Arrêté — Hors tolérance le 15/10/2026') > -1, /Arrêté le 15\\/10\\/2026/.test(carte), carte.indexOf('Essai du 02/11') > -1],
        ficheSansDate: B(sansDate), ficheDateSeule: B(dateSeule), ficheDateEtHtml: B(dateEtHtml), ficheDateBizarre: B(dateBizarre),
        raisonSansDate: S(sansDate).raison, raisonDateBizarre: S(dateBizarre).raison,
        rapport: [rap.indexOf('Arrêté — Hors tolérance le 15/10/2026') > -1, rap.indexOf('Interrompu — Hors tolérance le 15/10/2026') > -1],
        validation: [val.indexOf('Arrêté — Hors tolérance le 15/10/2026') > -1, /Hors tolérance<\\//.test(val)],
        memoire: [mem.statutEssai, mem.arretMotif, mem.arretDate],
        titreBouton: essaiEtatBouton(essaiStats(scReel, reel)).titre,
        horsCourse: JSON.stringify(scenarioEchec(scReel))
      }; })()`);
    t('date d\'arrêt — la raison dit le motif ET la date : « Arrêté — Hors tolérance le 15/10/2026 » (cas réel EMAG 2), « Arrêté — Casse / éclat d\'arête le 21/10/2026 · éclat arête p30 », « Arrêté — Problème de brut (éclat, maturité…) le 21/11/2026 · Éclat de brut à la pièce 30 »',
      J(r.raisons) === J(['Arrêté — Hors tolérance le 15/10/2026', 'Arrêté — Casse / éclat d\'arête le 21/10/2026 · éclat arête p30',
        'Arrêté — Problème de brut (éclat, maturité…) le 21/11/2026 · Éclat de brut à la pièce 30']), J(r.raisons));
    t('date d\'arrêt — sans date, aucune n\'est inventée ; une date qui n\'est pas au format ISO est affichée telle quelle',
      r.raisonSansDate === 'Arrêté — Problème de brut (éclat, maturité…)' && r.raisonDateBizarre === 'Arrêté — Problème de brut (éclat, maturité…) le 15/10/2026'
      && !/Arrêté le |essai-reserve/.test(r.ficheSansDate) && /essai-repere/.test(r.ficheSansDate)
      && r.ficheDateBizarre === r.ficheSansDate.replace('</div></div>', '</div><div class="essai-reserve">Arrêté le 15/10/2026</div></div>'),
      J([r.raisonSansDate, r.raisonDateBizarre, r.ficheSansDate, r.ficheDateBizarre]));
    t('date d\'arrêt — la fiche : le badge de tête ET le bloc d\'état disent la date, avec ou sans précision ; le texte saisi reste échappé',
      r.fiche[0] === true && r.fiche[1] === true && r.fiche[2] === true
      && r.ficheDateSeule === '<div class="essai-etat"><span class="essai-et-b essai-et-situation">Interrompu</span><span class="essai-et-b essai-et-motif">Casse / éclat d\'arête</span><div class="essai-reserve">Arrêté le 21/10/2026</div></div>'
      && /Arrêté le 21\/10\/2026 · éclat &lt;b>p30&lt;\/b>/.test(r.ficheDateEtHtml) && !/<b>p30/.test(r.ficheDateEtHtml),
      J(r.fiche) + ' | ' + r.ficheDateSeule + ' | ' + r.ficheDateEtHtml);
    t('date d\'arrêt — le rapport d\'essai : le bandeau verdict et la ligne « Situation » disent la date',
      r.rapport[0] === true && r.rapport[1] === true && r.badge[0] === '⏹ Arrêté — Hors tolérance le 15/10/2026', J([r.rapport, r.badge]));
    t('date d\'arrêt — le rapport de validation dit la date dans la colonne Statut',
      r.validation[0] === true && r.validation[1] === true, J(r.validation));
    t('date d\'arrêt — la mémoire des essais et l\'infobulle du bouton d\'état portent la date',
      r.memoire[0] === 'Arrêté — Hors tolérance le 15/10/2026' && r.memoire[1] === 'Hors tolérance' && r.memoire[2] === '2026-10-15'
      && r.titreBouton === 'Essai interrompu — Hors tolérance le 15/10/2026. Ouvrir pour modifier la situation, le motif, les résultats ou la conclusion.',
      J([r.memoire, r.titreBouton]));
    t('date d\'arrêt — le cas réel reste ce qu\'il était : arrêt technique avant sa charnière, scénario hors course sur cette preuve',
      r.horsCourse === JSON.stringify(['essai « Essai du 02/11 » arrêté avant sa charnière']), r.horsCourse);
  }

  /* ═══ 6e. (fix1) Matrice du scénario hors course — les cas rares, avec le résultat attendu ═══
     Trois mutants survivaient à la suite d'origine : l'exemption des causes EXTERNES munie
     d'une mesure hors seuil (a), le motif pré-coché (b — traité au bloc 3), et « autre » +
     résultats à compléter + mesure hors seuil (c). Règle ajoutée : un essai encore
     « ⚠ À clarifier » ne suffit pas à déclarer la campagne « terminée sans un seul essai
     conforme ». Code lu sur scenarioEchec : 0 = rien · 1 = « arrêté avant sa charnière » ·
     2 = « campagne terminée sans un seul essai conforme » · 3 = les deux. Cible : 80. */
  {
    const V = creerContexte('suivi-optimisation-projet.surge.sh');
    const e6 = V.ev;
    e6(MONTER);
    const M = e6(`(() => {
      const P = (id, p, b) => ({ id, piece: String(p), batt: b, battD: '', battG: '', logementId: 'lgm', pointMesure: '', usure: '' });
      const OK = (id, p) => P(id, p, '0.05'), HS = (id, p) => P(id, p, '0.15');
      let n = 0;
      const scDe = (essais) => { n = 0; return mkSc({ id: 'm', name: 'M',
        outils: [{ id: 'tm', numero: 'T526', logements: [{ id: 'lgm', nom: 'D6', ref: 'SL506', vc: 1500, f: 0.35, charniere: 80 }] }], essais: essais.map(x => ({ id: 'me' + (n++), titre: 'E' + n, extra: x[0], prels: x[1] })) }); };
      const LIT = (essais) => { const p = scenarioEchec(scDe(essais)) || [];
        return (p.some(x => x.indexOf('arrêté avant') > -1) ? 1 : 0) + (p.some(x => x.indexOf('campagne') > -1) ? 2 : 0); };
      const ETAT = (x) => { const sc = scDe([x]), st = essaiStats(sc, sc.essais[0]); return [st.status, st.ambigue]; };
      const PRECIS = { detailInterruption: 'arrêt décidé au poste' };
      const NC_NET = { situation: 'termine', resultats: 'complets', conclusion: 'pièce 80 hors tolérance, lot isolé' };
      const NC_A_CLARIFIER = { situation: 'termine' };
      const TERMINE_NET = { situation: 'termine', resultats: 'complets', conclusionTech: 'non_concluant' };
      const NC_NET_P = [OK('a', 30), HS('b', 80)], OK30 = [OK('a', 30)];
      const ANCIEN_CLARIFIE = Object.assign({}, TERMINE_NET, { origineLegacy: { cloture: { motif: 'autre', date: '2026-11-20', detail: 'Talon' } },
        clarification: { faitLe: '2026-12-02T10:00:00.000Z', par: 'Benjamin', note: 'allé au bout du lot' } });
      return {
        un: [
          ['interrompu — brut AVEC une mesure hors seuil (pièce 30)', [{ situation: 'interrompu', motifInterruption: 'brut' }, [HS('a', 30)]], 0, 'arrete', false],
          ['interrompu — machine avec une mesure hors seuil', [{ situation: 'interrompu', motifInterruption: 'machine' }, [HS('a', 30)]], 0, 'arrete', false],
          ['interrompu — planning avec une mesure hors seuil', [{ situation: 'interrompu', motifInterruption: 'planning' }, [HS('a', 30)]], 0, 'arrete', false],
          ['interrompu — autre outillage avec une mesure hors seuil', [{ situation: 'interrompu', motifInterruption: 'outillage_autre' }, [HS('a', 30)]], 0, 'arrete', false],
          ['interrompu — « autre » + résultats à compléter + mesure hors seuil', [{ situation: 'interrompu', motifInterruption: 'autre', resultats: 'a_completer', detailInterruption: PRECIS.detailInterruption }, [HS('a', 30)]], 0, 'arrete', false],
          ['interrompu — « autre » + résultats à compléter, SANS précision (à clarifier)', [{ situation: 'interrompu', motifInterruption: 'autre', resultats: 'a_completer' }, [HS('a', 30)]], 0, 'arrete', true],
          ['interrompu — « autre » + résultats complets + mesure hors seuil : la mesure fait foi', [{ situation: 'interrompu', motifInterruption: 'autre', resultats: 'complets', detailInterruption: PRECIS.detailInterruption }, [HS('a', 30)]], 1, 'arrete', false],
          ['interrompu — « autre » sans résultats précisés + mesure hors seuil', [{ situation: 'interrompu', motifInterruption: 'autre', detailInterruption: PRECIS.detailInterruption }, [HS('a', 30)]], 1, 'arrete', false],
          ['interrompu — « autre » + résultats complets, hors seuil À la charnière (80)', [{ situation: 'interrompu', motifInterruption: 'autre', resultats: 'complets', detailInterruption: PRECIS.detailInterruption }, [OK('a', 30), HS('b', 80)]], 0, 'arrete', false],
          ['interrompu — « autre » sans aucune mesure hors seuil', [{ situation: 'interrompu', motifInterruption: 'autre', detailInterruption: PRECIS.detailInterruption }, OK30], 0, 'arrete', false],
          ['interrompu — casse + résultats à compléter (la preuve technique prime)', [{ situation: 'interrompu', motifInterruption: 'casse', resultats: 'a_completer' }, OK30], 1, 'arrete', false],
          ['interrompu — casse APRÈS la charnière', [{ situation: 'interrompu', motifInterruption: 'casse' }, [OK('a', 80)]], 0, 'arrete', false],
          ['ancien arrêt « autre » (clôture d\\'avant) avec une mesure hors seuil : preuve, et à clarifier', [{ cloture: { motif: 'autre', date: '2026-11-20', detail: 'Talon' } }, [HS('a', 30)]], 1, 'arrete', true],
          ['interrompu — brut avec conclusion explicite « hors tolérance »', [{ situation: 'interrompu', motifInterruption: 'brut', conclusionTech: 'hors_tolerance' }, OK30], 1, 'arrete', false],
          ['en cours avec une sortie de seuil à 40 : un non conforme mesuré, pas un arrêt', [{ situation: 'en_cours' }, [OK('a', 20), HS('b', 40)]], 2, 'bad', false],
          ['terminé + complets, hors seuil À la charnière, conclusion rédigée : non conforme net', [NC_NET, NC_NET_P], 2, 'bad', false],
          ['terminé SANS résultats précisés, sortie de seuil à 40 : à clarifier — rien n\\'est déclaré', [NC_A_CLARIFIER, [OK('a', 30), HS('b', 40)]], 0, 'bad', true],
          ['terminé + complets + « casse / usure » : arrêt technique ET campagne', [{ situation: 'termine', resultats: 'complets', conclusionTech: 'casse_usure' }, OK30], 3, 'bad', false],
          ['terminé + « casse / usure » sans résultats précisés : preuve technique, campagne non déclarée', [{ situation: 'termine', conclusionTech: 'casse_usure' }, OK30], 1, 'bad', true],
          ['terminé + « non concluant » tout seul : rien à déclarer', [TERMINE_NET, OK30], 0, 'termine', false],
          ['en cours, rien de mesuré hors seuil', [{ situation: 'en_cours' }, OK30], 0, 'pending', false]
        ].map(([nom, x, code, status, amb]) => ({ nom, attendu: [code, [status, amb]], recu: [LIT([x]), ETAT(x)] })),
        deux: [
          ['un non conforme mesuré NET + un ancien arrêt « autre » à clarifier → la campagne n\\'est PAS déclarée', [[NC_NET, NC_NET_P], [{ cloture: { motif: 'autre', date: '2026-11-20', detail: 'Talon' } }, OK30]], 0],
          ['un non conforme net + un non conforme à clarifier (résultats non précisés) → PAS déclarée', [[NC_NET, NC_NET_P], [NC_A_CLARIFIER, [OK('a', 30), HS('b', 40)]]], 0],
          ['un non conforme net + un « terminé · non concluant » net → campagne terminée sans un seul conforme', [[NC_NET, NC_NET_P], [TERMINE_NET, OK30]], 2],
          ['un non conforme net + un essai en attente de résultats → pas terminée', [[NC_NET, NC_NET_P], [{ situation: 'termine', resultats: 'a_completer' }, OK30]], 0],
          ['un non conforme net + un conforme → rien à déclarer', [[NC_NET, NC_NET_P], [{ situation: 'termine', resultats: 'complets', conclusionTech: 'conforme_cible' }, OK30]], 0],
          ['un non conforme net + un essai encore en cours → pas terminée', [[NC_NET, NC_NET_P], [{ situation: 'en_cours' }, OK30]], 0],
          ['un non conforme net + l\\'ancien arrêt « autre » CLARIFIÉ en « terminé · non concluant » → la campagne est déclarée de nouveau', [[NC_NET, NC_NET_P], [ANCIEN_CLARIFIE, OK30]], 2],
          ['deux « terminé · non concluant » nets, aucun non conforme → rien', [[TERMINE_NET, OK30], [TERMINE_NET, OK30]], 0]
        ].map(([nom, x, code]) => ({ nom, attendu: code, recu: LIT(x) }))
      }; })()`);
    M.un.forEach(c => t('hors course (un essai) — ' + c.nom + ' : ' + ['rien', 'arrêté avant sa charnière', 'campagne sans un seul conforme', 'arrêt + campagne'][c.attendu[0]]
      + (c.attendu[1][1] ? ' (⚠ à clarifier)' : ''), J(c.recu) === J(c.attendu), 'reçu=' + J(c.recu)));
    M.deux.forEach(c => t('hors course (campagne) — ' + c.nom + ' : ' + ['rien', 'arrêté avant sa charnière', 'campagne sans un seul conforme', 'arrêt + campagne'][c.attendu],
      c.recu === c.attendu, 'reçu=' + c.recu));
  }

  /* ═══ 7. Voyage des champs : export → restauration Remplacer + Fusionner → à froid ; synchro ═══ */
  {
    const avant = ev(EMPREINTE);
    const jsonExport = await ev('(async () => JSON.stringify(await construirePayloadExport()))()');
    t('export JSON : les trois dimensions, l\'archive et la clarification partent dans le fichier',
      /"situation":"termine"/.test(jsonExport) && /"resultats":"a_completer"/.test(jsonExport) && /"origineLegacy"/.test(jsonExport) && /"clarification"/.test(jsonExport) && /"conclusionTech":"conforme_partiel"/.test(jsonExport));
    // vidage intégral puis restauration « Remplacer »
    C.ls.clear(); C.idb.vider();
    ev(`(() => { lignes = []; projets = []; responsables = []; backlog = []; specsUsine = {}; livraisons = []; catalogue = []; plan = [];
      conso2025 = null; consoReelle = null; planSource = 'theo'; consoSemaines = 52; planReglages = {}; synchroNote = null; derniereVisite = null;
      data = []; activeLigneId = null; activeReferenceId = null; activeOpId = null; activeId = null; })()`);
    t('vidage intégral avant restauration confirmé', ev('lignes.length') === 0);
    await ev(`(async () => { const parsed = JSON.parse(${JSON.stringify(jsonExport)}); const prep = preparerImportDepuis(parsed);
      if (!prep) throw new Error('preparerImportDepuis a renvoyé null'); importEnAttente = Object.assign({ parsed }, prep); appliquerImport('remplace');
      if (appliquerImport.dernierePersistance) await appliquerImport.dernierePersistance; })()`);
    t('restauration « Remplacer » : situation, résultats, conclusion, réserves, motif, clarification et origineLegacy identiques',
      ev(EMPREINTE) === avant);
    ev(`(() => { lignes = []; projets = []; responsables = []; backlog = []; specsUsine = {}; livraisons = []; catalogue = []; plan = [];
      conso2025 = null; consoReelle = null; planSource = 'theo'; consoSemaines = 52; planReglages = {}; synchroNote = null; derniereVisite = null;
      data = []; activeLigneId = null; activeReferenceId = null; activeOpId = null; activeId = null; loadAll(); })()`);
    t('rechargement à froid : tout est restitué à l\'identique', ev(EMPREINTE) === avant);
    ev(MONTER);
    t('normalizeScenario conserve les champs sans en inventer : un ancien essai reste sans situation, un essai neuf garde les siens',
      ev(`(() => { const n = normalizeScenario(JSON.parse(JSON.stringify(scLot1)));
        const a = n.essais.find(e => e.id === 'e_leg_autre'), b = n.essais.find(e => e.id === 'e_term'), c = n.essais.find(e => e.id === 'e_brut');
        return !('situation' in a) && !('resultats' in a) && JSON.stringify(a.cloture) === JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' })
          && b.situation === 'termine' && b.resultats === 'a_completer' && c.motifInterruption === 'brut' && c.dateInterruption === '2026-11-21'; })()`));
    // fusion : le fichier entrant porte un essai clarifié ailleurs (plus récent) et un essai complété
    const entrant = ev(`(() => {
      const copie = JSON.parse(JSON.stringify(lignes));
      const sc = copie[0].references[0].ops[0].scenarios.find(x => x.id === 's_lot1');
      const autre = sc.essais.find(e => e.id === 'e_leg_autre');
      Object.assign(autre, { modifieLe: '2026-12-02T09:00:00.000Z' });
      clarifierEssaiLegacy(sc, autre, { situation: 'termine', resultats: 'complets', conclusionTech: 'conforme_partiel', reserves: 'Lots de bruts frais J12', par: 'Matis', note: 'clarifié sur un autre poste' });
      const br = sc.essais.find(e => e.id === 'e_brut'); br.reserves = 'Mesures Marposs à venir'; br.modifieLe = '2026-12-02T09:30:00.000Z';
      return JSON.stringify({ format: 8, revision: (revision || 0) + 5, lignes: copie });
    })()`);
    await ev(`(async () => { const parsed = JSON.parse(${JSON.stringify(entrant)}); const prep = preparerImportDepuis(parsed);
      importEnAttente = Object.assign({ parsed }, prep); appliquerImport('fusion'); if (appliquerImport.dernierePersistance) await appliquerImport.dernierePersistance; })()`);
    const fus = ev(`(() => { const sc = lignes[0].references[0].ops[0].scenarios.find(x => x.id === 's_lot1');
      const a = sc.essais.find(e => e.id === 'e_leg_autre'), b = sc.essais.find(e => e.id === 'e_brut');
      return [a.situation, a.resultats, a.conclusionTech, a.reserves, a.motifInterruption, JSON.stringify(a.origineLegacy.cloture), a.clarification.par, a.clarification.note,
        JSON.stringify(a.cloture), b.reserves, essaiStats(sc, a).status, essaiStats(sc, b).status]; })()`);
    t('fusion : l\'essai clarifié sur un autre poste arrive ENTIER (3 dimensions, origineLegacy, clarification, clôture d\'origine conservée)',
      JSON.stringify(fus) === JSON.stringify(['termine', 'complets', 'conforme_partiel', 'Lots de bruts frais J12', '', JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' }),
        'Matis', 'clarifié sur un autre poste', JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' }), 'Mesures Marposs à venir', 'partiel', 'arrete']),
      JSON.stringify(fus));
    ev(`(() => { lignes = []; projets = []; responsables = []; backlog = []; specsUsine = {}; livraisons = []; catalogue = []; plan = [];
      conso2025 = null; consoReelle = null; planSource = 'theo'; consoSemaines = 52; planReglages = {}; synchroNote = null; derniereVisite = null;
      data = []; activeLigneId = null; activeReferenceId = null; activeOpId = null; activeId = null; loadAll(); })()`);
    const fusFroid = ev(`(() => { const sc = lignes[0].references[0].ops[0].scenarios.find(x => x.id === 's_lot1');
      const a = sc.essais.find(e => e.id === 'e_leg_autre'); return [a.situation, a.resultats, a.reserves, JSON.stringify(a.origineLegacy.cloture), a.clarification.par]; })()`);
    t('fusion puis rechargement à froid : la clarification voyage complète', JSON.stringify(fusFroid) === JSON.stringify(['termine', 'complets', 'Lots de bruts frais J12', JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' }), 'Matis']), JSON.stringify(fusFroid));
    // synchro : découper → fusionner à trois voies → recomposer
    const syn = ev(`(() => {
      const clone = o => JSON.parse(JSON.stringify(o));
      const etat0 = syEtatLocal();
      const dec0 = syDecouper(etat0);
      const idSc = Object.keys(dec0.shards).find(id => id.indexOf('sc:o40:s_lot1') === 0);
      const base = dec0.shards[idSc].body;
      // local : on précise les réserves de l'essai « terminé à 50 » sur CE poste
      const local = clone(base);
      local.essais.find(e => e.id === 'e_term').reserves = 'Réserves posées ici';
      // distant : sur un AUTRE poste, l'ancienne fin renseignée est clarifiée et l'essai en cours est interrompu pour la machine
      const distant = clone(base);
      const fin = distant.essais.find(e => e.id === 'e_leg_fin');
      clarifierEssaiLegacy({ outils: [] }, fin, { situation: 'termine', resultats: 'a_completer', conclusionTech: 'non_concluant', reserves: 'Marposs en attente', par: 'Julien', note: 'vu avec Matis' });
      const enc = distant.essais.find(e => e.id === 'e_encours');
      clarifierEssaiLegacy({ outils: [] }, enc, { situation: 'interrompu', motifInterruption: 'machine', detailInterruption: 'Panne broche', dateInterruption: '2026-12-01', par: 'Julien' });
      const conflits = [];
      const corps = {};
      Object.keys(dec0.shards).forEach(id => { corps[id] = (id === idSc) ? syFusion(base, local, distant, conflits, id, 'local') : dec0.shards[id].body; });
      const etat = syAssembler(corps);
      const sc = etat.lignes[0].references[0].ops[0].scenarios.find(x => x.id === 's_lot1');
      const E = id => sc.essais.find(e => e.id === id);
      const remonte = Object.fromEntries(Object.keys(dec0.shards).map(id => [id, dec0.shards[id].body]));
      // l'empreinte de TOUT ce que porte un essai pour son état (les champs hors essais de l'arbre ne sont pas concernés ici)
      const sign = arbre => JSON.stringify(arbre.flatMap(l => l.references.flatMap(r => r.ops.flatMap(o => o.scenarios.flatMap(sc => (sc.essais || []).map(e => {
        const et = essaiEtatResolve(sc, e);
        return [sc.id, e.id, et.situation, et.resultats, et.conclusionTech, et.reserves, et.motifInterruption, et.detailInterruption, et.dateInterruption,
          e.cloture === undefined ? 'absent' : JSON.stringify(e.cloture), e.origineLegacy === undefined ? 'absent' : JSON.stringify(e.origineLegacy),
          e.clarification === undefined ? 'absent' : JSON.stringify(e.clarification), e.dateFin, e.conclusion, e.observations, (e.prelevements || []).length,
          essaiStats(sc, e).status, essaiStats(sc, e).tenueTexte];
      }))))));
      return { nConflits: conflits.length,
        localGarde: E('e_term').reserves,
        distant1: [E('e_leg_fin').situation, E('e_leg_fin').resultats, E('e_leg_fin').conclusionTech, E('e_leg_fin').reserves, E('e_leg_fin').clarification && E('e_leg_fin').clarification.par, E('e_leg_fin').clarification && E('e_leg_fin').clarification.note, JSON.stringify(E('e_leg_fin').origineLegacy.dateFin), E('e_leg_fin').conclusion],
        distant2: [E('e_encours').situation, E('e_encours').motifInterruption, E('e_encours').detailInterruption, E('e_encours').dateInterruption, E('e_encours').motifInterruption === 'casse'],
        intacts: [E('e_brut').motifInterruption, E('e_ok').conclusionTech, E('e_partiel').reserves],
        sansChangement: sign(syAssembler(remonte).lignes) === sign(etat0.lignes) ? '' : "empreinte des essais différente après l'aller-retour" };
    })()`);
    t('synchro syDecouper → syAssembler : aller-retour sans perte (situation, résultats, conclusion, réserves, motif, clôture, origineLegacy, clarification de chaque essai)', syn.sansChangement === '', syn.sansChangement);
    t('synchro syDecouper → syFusion → syAssembler : les deux côtés se cumulent sans conflit (réserves locales + clarifications distantes), les autres essais sont intacts',
      syn.nConflits === 0 && syn.localGarde === 'Réserves posées ici' && JSON.stringify(syn.intacts) === JSON.stringify(['brut', 'conforme_cible', 'Bruts frais J12']), JSON.stringify(syn));
    t('synchro : la clarification distante arrive entière (situation, résultats, conclusion, réserves, origineLegacy, clarification)',
      JSON.stringify(syn.distant1) === JSON.stringify(['termine', 'a_completer', 'non_concluant', 'Marposs en attente', 'Julien', 'vu avec Matis', JSON.stringify('2026-11-18'), 'Conclusion rédigée à lépoque']),
      JSON.stringify(syn.distant1));
    t('synchro : l\'interruption distante pour la machine n\'est pas déformée en casse', JSON.stringify(syn.distant2) === JSON.stringify(['interrompu', 'machine', 'Panne broche', '2026-12-01', false]), JSON.stringify(syn.distant2));
  }

  /* ═══ 8. Parcours 1 — Benjamin après 15 jours (cas type DV356) ═══ */
  {
    const D = creerContexte('suivi-optimisation-projet.surge.sh');
    const e2 = D.ev;
    e2(MONTER);
    // il rouvre le suivi : les trois essais caractéristiques sont dans le fichier
    const vu = e2(`(() => {
      const autres = scLot1.essais.find(e => e.id === 'e_leg_autre'), term = scLot1.essais.find(e => e.id === 'e_term'), brut = scLot1.essais.find(e => e.id === 'e_brut');
      const chrono = planChronologieHTML(planChronologieEssais());
      const valide = rapportValidationHTML(scLot1);
      const a4 = missionA4HTML();
      return { carteAutre: essaiCardHTML(scLot1, autres, true), carteTerm: essaiCardHTML(scLot1, term, true), carteBrut: essaiCardHTML(scLot1, brut, true), chrono, valide, a4,
        statuts: essaisRecents(12).filter(x => x.titre).map(x => x.titre + '=' + x.statut) };
    })()`);
    t('parcours 1 : à l\'ouverture, l\'ancien essai ambigu porte ⚠ À clarifier sur sa fiche, dans la chronologie et le rapport de validation',
      /status-badge aclarer/.test(vu.carteAutre) && /⚠ À clarifier<\/span> — /.test(vu.chrono) && /⚠ À clarifier/.test(vu.valide),
      ["/status-badge aclarer/.test(carte)=" + /status-badge aclarer/.test(vu.carteAutre), "chrono=" + /⚠ À clarifier<\/span> — /.test(vu.chrono), "valide=" + /⚠ À clarifier/.test(vu.valide)].join(' '));
    t('parcours 1 : l\'essai terminé à mesures partielles dit « au moins 50 pièces » et « Résultats à compléter »',
      /au moins 50 pièces/.test(vu.carteTerm) && />Résultats à compléter</.test(vu.carteTerm) && !/status-badge aclarer/.test(vu.carteTerm));
    t('parcours 1 : l\'essai interrompu pour brut est dit « Interrompu — brut », jamais casse ni à clarifier',
      /Interrompu/.test(vu.carteBrut) && /brut/i.test(vu.carteBrut) && !/Casse/.test(vu.carteBrut) && !/status-badge aclarer/.test(vu.carteBrut));
    t('parcours 1 : la frise et l\'A4 Mission ne prennent plus un essai terminé pour « en cours »',
      /terminé — résultats ou conclusion à compléter/.test(vu.chrono) && /terminé, résultats à compléter/.test(vu.a4) && /arrêté/.test(vu.a4));
    // il clarifie : fin normale, tenue partielle, sous réserve des Marposs
    const pan = D.ctx.document.getElementById('cloturePanel');
    pan.hidden = false;
    e2(`clotureCtx = { scId: 's_lot1', essaiId: 'e_leg_autre' }; renderCloturePanel();`);
    pan.querySelector('[data-etat-situation="termine"]').click();
    pan.querySelector('[data-etat-resultats="complets"]').click();   // il sait que le lot est allé au bout : résultats complets
    D.ctx.document.getElementById('etatConclusion').value = 'conforme_partiel'; D.ctx.document.getElementById('etatConclusion').dispatch('change');
    D.ctx.document.getElementById('etatReserves').value = 'Sous réserve des mesures Marposs';
    D.ctx.document.getElementById('etatGo').click();
    const cl = e2(`(() => { const es = scLot1.essais.find(e => e.id === 'e_leg_autre'), st = essaiStats(scLot1, es);
      return { sit: es.situation, res: es.resultats, con: es.conclusionTech, resv: es.reserves, motif: es.motifInterruption, status: st.status, amb: st.ambigue,
        origine: es.origineLegacy, cloture: es.cloture, clarif: es.clarification, tenue: st.tenueTexte, carte: essaiCardHTML(scLot1, es, true) }; })()`);
    t('parcours 1 : clarification vers « terminé » + résultats complets + tenue partielle + réserves ; statut « partiel » (ni validé, ni hors course), plus de ⚠',
      cl.sit === 'termine' && cl.res === 'complets' && cl.con === 'conforme_partiel' && cl.resv === 'Sous réserve des mesures Marposs' && cl.motif === ''
      && cl.status === 'partiel' && cl.amb === false && e2('JSON.stringify(scenarioEchec(scLot1))') === 'null',
      JSON.stringify([cl.sit, cl.res, cl.con, cl.status, cl.amb]));
    t('parcours 1 : origineLegacy conserve la trace d\'origine (clôture « autre » du 20/11, observations), la clôture reste en place, la clarification est tracée par Benjamin',
      JSON.stringify(cl.origine.cloture) === JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' }) && cl.origine.observations === "Observation d'origine"
      && JSON.stringify(cl.cloture) === JSON.stringify({ motif: 'autre', date: '2026-11-20', detail: 'Talon' }) && cl.clarif.par === 'Benjamin',
      JSON.stringify(cl.origine));
    t('parcours 1 : la fiche dit « Terminé · tenue partielle », « au moins 40 pièces », les réserves, et l\'origine conservée est dans le rapport',
      /Terminé · tenue partielle/.test(cl.carte) && /au moins 40 pièces/.test(cl.carte) && /Sous réserve des mesures Marposs/.test(cl.carte)
      && /Essai clarifié .+ par Benjamin — état d'origine conservé : ancienne clôture : Autre le 2026-11-20/.test(e2('essaiRapportHTML(scLot1, scLot1.essais.find(e => e.id === "e_leg_autre"), [])')));
    t('parcours 1 : zéro écriture réseau pendant tout le parcours', D.fetchCalls.length === 0, 'appels=' + D.fetchCalls.length);
  }

  /* ═══ 9. Parcours 2 — Matis au poste ═══ */
  {
    const M = creerContexte('suivi-optimisation-projet.surge.sh');
    const e3 = M.ev;
    e3(MONTER);
    e3(`(() => { scMatis = mkSc({ id: 's_matis', name: 'Matis au poste — cible 80',
      outils: [{ id: 'tm', numero: 'T521', logements: [{ id: 'lgm', nom: 'D1', ref: 'SL506', vc: 1500, f: 0.35, charniere: 80 }] }], essais: [] });
      lignes[0].references[0].ops[0].scenarios.push(scMatis); activeId = 's_matis'; })()`);
    // « + Ajouter un essai » : exactement ce que fait le bouton (nouvel essai en cours)
    e3(`(() => { const sc = scMatis, today = new Date().toISOString().slice(0, 10);
      sc.essais.push({ id: 'e_matis', titre: 'Essai 1', date: today, equipe: '', operateur: '', but: '', observations: '', conclusion: '', maturiteBruts: '',
        params: { logements: snapshotLogements(sc) }, marposs: { debut: '', fin: '', releves: [] }, photos: [],
        situation: 'en_cours', resultats: '', conclusionTech: '', reserves: '', motifInterruption: '', detailInterruption: '', dateInterruption: '',
        prelevements: [], modifieLe: new Date().toISOString() }); })()`);
    t('parcours 2 : un essai neuf est « en cours », sans résultat ni conclusion, et la fiche n\'affiche rien de bruitant',
      e3('(() => { const st = essaiStats(scMatis, scMatis.essais[0]); return [st.situation, st.resultats, st.conclusionTech, st.status]; })()').join('|') === 'en_cours|||pending'
      && e3('essaiEtatBlocHTML(scMatis, scMatis.essais[0], essaiStats(scMatis, scMatis.essais[0]))') === '');
    // saisie : pièce 25 puis pièce 50 (ce qu'écrit le mode atelier)
    e3(`(() => { const es = scMatis.essais[0]; const P = (id, piece) => ({ id, piece: String(piece), batt: '0.05', battD: '', battG: '', logementId: 'lgm', pointMesure: '', usure: '' });
      es.prelevements.push(P('m1', 25)); toucherEssai(es); })()`);
    const apres25 = e3('(() => { const st = essaiStats(scMatis, scMatis.essais[0]); return [st.status, st.dernierePieceConforme, st.tenueTexte]; })()');
    e3(`(() => { const es = scMatis.essais[0]; es.prelevements.push({ id: 'm2', piece: '50', batt: '0.05', battD: '', battG: '', logementId: 'lgm', pointMesure: '', usure: '' }); toucherEssai(es); })()`);
    const apres50 = e3('(() => { const st = essaiStats(scMatis, scMatis.essais[0]); return [st.status, st.dernierePieceConforme, st.tenueTexte, st.raison]; })()');
    t('parcours 2 : pièce 25 puis pièce 50 sur cible 80 → « en cours », tenue « au moins 25 » puis « au moins 50 pièces »',
      JSON.stringify(apres25) === JSON.stringify(['pending', 25, 'Tenue conforme sur au moins 25 pièces'])
      && JSON.stringify(apres50) === JSON.stringify(['pending', 50, 'Tenue conforme sur au moins 50 pièces', 'T521 D1 50/80 p']), JSON.stringify([apres25, apres50]));
    // ouverture du panneau DEPUIS la fiche essai (le câblage du bouton .essai-cloture)
    const carte = e3('essaiCardHTML(scMatis, scMatis.essais[0], true)');
    const bouton = /class="ghost small essai-cloture[^"]*"[^>]*>([^<]*)</.exec(carte);
    t('parcours 2 : la fiche propose « ✓ Terminer… » (le bouton .essai-cloture, plus « ⏹ Clôturer »)', !!bouton && bouton[1] === '✓ Terminer…', bouton ? bouton[1] : 'introuvable');
    const pan = M.ctx.document.getElementById('cloturePanel');
    e3(`clotureCtx = { scId: 's_matis', essaiId: 'e_matis' }; ouvrirPanneau('cloturePanel'); renderCloturePanel();`);
    t('parcours 2 : le panneau s\'ouvre (câblage de la fiche), la cible visée de 80 est rappelée intacte', pan.hidden === false && /Visée : T521 D1 80 p\./.test(pan.innerHTML));
    // 2 actions : « Terminé » puis « Résultats à compléter » — aucun motif saisi — puis validation
    pan.querySelector('[data-etat-situation="termine"]').click();
    pan.querySelector('[data-etat-resultats="a_completer"]').click();
    M.ctx.document.getElementById('etatGo').click();
    const fin = e3(`(() => { const es = scMatis.essais[0], st = essaiStats(scMatis, es);
      return { sit: es.situation, res: es.resultats, motif: es.motifInterruption, aCloture: Object.prototype.hasOwnProperty.call(es, 'cloture'),
        chSc: scMatis.outils[0].logements[0].charniere, chEssai: es.params.logements[0].charniere, status: st.status, tenue: st.tenueTexte,
        bandeau: dernierEssaiEnCours() && dernierEssaiEnCours().essaiId, dateFin: !!es.dateFin, carte: essaiCardHTML(scMatis, es, true) }; })()`);
    t('parcours 2 : « Terminé » + « Résultats à compléter » en 2 actions, sans aucun motif → statut « a_completer », « au moins 50 pièces », sorti du bandeau',
      fin.sit === 'termine' && fin.res === 'a_completer' && fin.motif === '' && fin.aCloture === false && fin.status === 'a_completer'
      && fin.tenue === 'Tenue conforme sur au moins 50 pièces' && fin.bandeau !== 'e_matis' && fin.dateFin === true
      && /Terminé · résultats à compléter/.test(fin.carte) && /Résultats à compléter/.test(fin.carte), JSON.stringify(fin));
    t('parcours 2 : la charnière 80 n\'a pas bougé (scénario et conditions d\'essai)', fin.chSc === 80 && fin.chEssai === 80, JSON.stringify([fin.chSc, fin.chEssai]));
    // interruption rapide pour défaut de brut sur un second essai
    e3(`(() => { const sc = scMatis; sc.essais.push(mkEssai(sc, 'e_matis2', 'Essai 2', { situation: 'en_cours' }, [mkPrel('m3', 25, 0.05, 'lgm')])); })()`);
    e3(`clotureCtx = { scId: 's_matis', essaiId: 'e_matis2' }; renderCloturePanel();`);
    pan.querySelector('[data-etat-situation="interrompu"]').click();
    const go = M.ctx.document.getElementById('etatGo');
    go.click();
    const bloque = e3('scMatis.essais[1].situation');
    const motif = M.ctx.document.getElementById('etatMotif');
    motif.value = 'brut'; motif.dispatch('change');
    go.click();
    const br = e3(`(() => { const es = scMatis.essais[1], st = essaiStats(scMatis, es);
      return [${JSON.stringify(bloque)}, es.situation, es.motifInterruption, st.status, /brut/i.test(st.raison), /Casse/.test(st.raison), JSON.stringify(scenarioEchec(scMatis)), charniereReelle(scMatis, 'lgm').borneInf,
        scMatis.outils[0].logements[0].charniere, /Problème de brut/.test(essaiRapportHTML(scMatis, es, []))]; })()`);
    t('parcours 2 : interruption « brut » sans motif pré-coché (validation bloquée), puis motif brut — jamais déformée en casse d\'outil',
      JSON.stringify(br) === JSON.stringify(['en_cours', 'interrompu', 'brut', 'arrete', true, false, 'null', true, 80, true]), JSON.stringify(br));
    t('parcours 2 : zéro écriture réseau pendant tout le parcours', M.fetchCalls.length === 0, 'appels=' + M.fetchCalls.length);
  }

  console.log((echecs ? '  ECHEC ' : '  ok  ') + 'lot1 : ' + ok + ' vérifications passées, ' + echecs + ' échec(s)');
  process.exit(echecs ? 1 : 0);
})().catch(e => { console.log('  ECHEC lot1 : le test a planté — ' + (e && (e.name + ': ' + e.message) || e)); console.log(String(e && e.stack || '').split('\n').slice(0, 4).join('\n')); process.exit(1); });
