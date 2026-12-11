#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(REPO, 'bilan_economique.html'), 'utf8');

const mScript = html.match(/<script>([\s\S]*?)<\/script>/g);
if (!mScript || !mScript.length) { console.error('Aucun bloc <script> trouvé'); process.exit(1); }
const bigScript = mScript.reduce((a, b) => (b.length > a.length ? b : a), '').replace(/^<script>|<\/script>$/g, '');

let ok = 0, echecs = 0;
function t(label, cond, detail) {
  if (cond) { ok++; console.log('  OK  ' + label); }
  else { echecs++; console.error('  KO  ' + label + (detail ? ' -> ' + detail : '')); }
}

const noop = () => {};
const fakeEl = () => ({
  style: { setProperty: noop, removeProperty: noop }, dataset: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  setAttribute: noop, getAttribute: () => null, removeAttribute: noop,
  addEventListener: noop, querySelector: () => fakeEl(), querySelectorAll: () => [],
  appendChild: noop, prepend: noop, remove: noop, innerHTML: '', textContent: '', value: '', hidden: true, checked: false,
  closest: () => null, focus: noop, click: noop
});
const store = {};
const sandbox = {
  window: {},
  document: {
    getElementById: () => fakeEl(),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => fakeEl(),
    body: fakeEl(),
    documentElement: fakeEl(),
    addEventListener: noop
  },
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  },
  sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  location: { hostname: 'localhost', href: 'http://localhost/', search: '', hash: '' },
  navigator: { userAgent: 'node-test' },
  console, Math, Date, JSON, Object, Array, String, Number, Boolean, Set, Map, RegExp, Error, parseFloat, parseInt, isNaN, isFinite,
  setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
  requestAnimationFrame: noop, confirm: () => true, alert: noop, prompt: () => '',
  URL: { createObjectURL: () => 'blob:test' }, Blob: function(a){ this.parts = a; },
  ResizeObserver: function(){ this.observe = noop; },
  addEventListener: noop, removeEventListener: noop,
  matchMedia: () => ({ matches: false, addEventListener: noop, addListener: noop }),
  performance: { now: () => 0 }, crypto: { randomUUID: () => '00000000-0000-4000-8000-000000000000' },
  getComputedStyle: () => ({ backgroundColor: 'rgb(255,255,255)', getPropertyValue: () => '' }),
  fetch: () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}), text: () => Promise.resolve('') })
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);
vm.runInContext(bigScript, ctx);

console.log('=== Tests Simulateur Prospective CPP (v4.184.0) ===');

const refFixture = {
  id: 'ref-dv356',
  nom: 'DV356x26',
  productionAnnuelle: '100000',
  cibleCPP: '0.090',
  ops: [
    {
      id: 'op10', nom: 'OP10', config: {},
      scenarios: [
        {
          id: 'sc10-prod', name: 'Prod OP10', baseline: true, statut: 'serie',
          outils: [{ numero: 'T517', logements: [
            { id: 'l10-1', nom: 'D1', reference: 'CNMX 120716', prix: '10', aretes: '4', charniere: '100', tempsCoupe: '5.0' }
          ]}]
        },
        {
          id: 'sc10-essai', name: 'Essai LKT', baseline: false, statut: 'essai',
          outils: [{ numero: 'T517', logements: [
            { id: 'l10-1', nom: 'D1', reference: 'CNMX 120716', prix: '10', aretes: '4', charniere: '125', tempsCoupe: '4.0' }
          ]}]
        }
      ]
    },
    {
      id: 'op30', nom: 'OP30', config: {},
      scenarios: [
        {
          id: 'sc30-prod', name: 'Prod OP30', baseline: true, statut: 'serie',
          outils: [{ numero: 'T535S', description: 'Foret carbure', logements: [
            { id: 'l30-1', nom: 'D1', reference: 'FORET 15.3', prix: '80', aretes: '1', charniere: '500', tempsCoupe: '8.0' }
          ]}]
        }
      ]
    },
    {
      id: 'op40', nom: 'OP40', config: {},
      scenarios: [
        {
          id: 'sc40-prod', name: 'Prod OP40', baseline: true, statut: 'serie',
          outils: [{ numero: 'T549', logements: [
            { id: 'l40-1', nom: 'D1', reference: 'SNGN 090408', prix: '9.56', aretes: '8', charniere: '50', tempsCoupe: '21.8' }
          ]}]
        }
      ]
    }
  ]
};

const snapBefore = JSON.stringify(refFixture);
ctx._refTest = refFixture;

// 1. Baseline sans modif (OP30 percage exclue du CPP !)
const rBase = vm.runInContext(`calculerSimulationCpp(_refTest, { referenceId: 'ref-dv356' }, 'EMAG 2')`, ctx);
const expectedProd = (10 / (4 * 100)) + (9.56 / (8 * 50)); // 0.025 + 0.0239 = 0.0489 (hors OP30!)
t('CPP Prod total exact hors OP30 percage (0.0489)', Math.abs(rBase.cppProdTotal - expectedProd) < 1e-9, rBase.cppProdTotal);
t('OP30 exclue du simulateur et tracee dans opsExcluesPercage', rBase.ops.length === 2 && rBase.opsExcluesPercage.includes('OP30'));
t('HESSAPP OP25 detectee comme percage', vm.runInContext(`simCppEstOpPercage({ nom: 'OP25' }, 'HESSAPP') && !simCppEstOpPercage({ nom: 'OP25' }, 'EMAG 2')`, ctx));
t('Sans modif : CPP Simule == CPP Prod', Math.abs(rBase.cppSimTotal - rBase.cppProdTotal) < 1e-9);
t('Aucun levier sans modif', rBase.leviers.length === 0);

// 2. Mixeur OP10 (sc10-essai) + surcharge prix OP40 (9.56 -> 8.90) + volume 2027 (120000) + objectif + temps
const rSim = vm.runInContext(`calculerSimulationCpp(_refTest, {
  nom: 'Budget 2027 - Matis',
  referenceId: 'ref-dv356',
  volumeSimule: '120000',
  objectifCpp: '0.045',
  inclureTemps: true,
  choixOp: { op10: 'sc10-essai' },
  surcharges: { 'op40::l40-1': { prix: '8.90' } }
})`, ctx);
const expectedSim = (10 / (4 * 125)) + (8.90 / (8 * 50)); // 0.020 + 0.02225 = 0.04225
t('Mixeur OP + surcharge prix calcule CPP Simule exact (0.04225)', Math.abs(rSim.cppSimTotal - expectedSim) < 1e-9, rSim.cppSimTotal);
t('Volume 2027 (120000) applique au gain annuel', Math.abs(rSim.gainAnnuel - ((expectedProd - expectedSim) * 120000)) < 1e-6, rSim.gainAnnuel);
t('Objectif 0.045 atteint (ecartObjectif < 0)', rSim.ecartObjectif !== null && rSim.ecartObjectif < 0, rSim.ecartObjectif);
t('Option temps de coupe calcule delta (-1.0 s)', Math.abs(rSim.deltaTempsTotal - (-1.0)) < 1e-9, rSim.deltaTempsTotal);
t('2 leviers detectes (1 scenario OP10 + 1 surcharge OP40)', rSim.leviers.length === 2, rSim.leviers.length);
t('Isolation stricte : refFixture Prod intacte', JSON.stringify(refFixture) === snapBefore);

// 3. Rapport HTML imprimable PDF
const htmlPdfSansTemps = vm.runInContext(`genererRapportSimulationCppHTML(_refTest, {
  nom: 'Budget 2027 - Matis',
  referenceId: 'ref-dv356',
  volumeSimule: '120000',
  objectifCpp: '0.045',
  inclureTemps: false,
  note: 'Validation prevision 2027',
  choixOp: { op10: 'sc10-essai' },
  surcharges: { 'op40::l40-1': { prix: '8.90' } }
}, 'EMAG 2')`, ctx);
t('Rapport PDF contient titre, @media print et leviers',
  htmlPdfSansTemps.includes('Budget 2027 - Matis') && htmlPdfSansTemps.includes('@media print') && htmlPdfSansTemps.includes('Leviers activés'));
t('Rapport PDF sans option temps n affiche pas colonne Coupe Prod', !htmlPdfSansTemps.includes('Coupe Prod'));
t('Confidentialite absolue : zero mention SPK / CeramTec / P_req dans le rapport PDF',
  !/\bSPK\b|CeramTec|P_req/i.test(htmlPdfSansTemps));

const htmlPdfAvecTemps = vm.runInContext(`genererRapportSimulationCppHTML(_refTest, {
  nom: 'Budget 2027 + Temps',
  referenceId: 'ref-dv356',
  inclureTemps: true,
  choixOp: { op10: 'sc10-essai' }
}, 'EMAG 2')`, ctx);
t('Rapport PDF avec option temps affiche Coupe Prod et -1,0 s',
  htmlPdfAvecTemps.includes('Coupe Prod') && htmlPdfAvecTemps.includes('-1,0 s'));

// 4. Fusion & SY_CLES_PARTAGEES
const fusionOk = vm.runInContext(`(() => {
  const a = [{ id: 's1', nom: 'Ancien', dateMaj: '2026-12-01T10:00:00Z' }];
  const b = [{ id: 's1', nom: 'Recent', dateMaj: '2026-12-09T10:00:00Z' }, { id: 's2', nom: 'Autre', dateMaj: '2026-12-08T10:00:00Z' }];
  const m = fusionnerSimulationsCpp(a, b);
  return m.length === 2 && m.find(x => x.id === 's1').nom === 'Recent';
})()`, ctx) && /SY_CLES_PARTAGEES\s*=\s*\[[^\]]*"simulationsCpp"/.test(html);
t('Fusion par id/dateMaj + SY_CLES_PARTAGEES porte simulationsCpp', fusionOk === true);

console.log('\nsimulateur_cpp : ' + ok + ' vérifications passées, ' + echecs + ' échec(s)');
process.exit(echecs ? 1 : 0);
