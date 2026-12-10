/* Injection v2 des programmes CN dans l'outil — maj machine 10-12-2026 (dossier Fred).
   Sur le modèle exact de pg_inject.mjs (Nova, 01/12/2026) :
   - programmes MODIFIÉS -> nouvelle VERSION (numero = max+1) dans le shard pg existant,
     la v1 est refermée (enMachineJusqua = 2026-12-10, période close) — jamais d'écrasement ;
   - programmes NOUVEAUX (EMAG 3 / 330x28) -> nouveau shard pg v1 sur les OPs déjà présentes
     dans le tree (o-EMAG3-330X28RPEK0-OP10/OP20/OP40, actuellement 0 programme) ;
   - tree : programmeIds ajoutés sur les 3 OPs 330, rev+1 OPTIMISTE (gardé par rev lue) ;
   - blobs : déduplication par sha ;
   - espaces : prod uniquement.
   Génère scripts/pg_inject2.sql. N'exécute rien lui-même. */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RACINE = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const PROG = join(RACINE, "Programmes");
const ES = "prod";
const AUTEUR = "Hermes (maj programmes machine 10-12-2026)";
const JOUR = "2026-12-10";
const SOURCE = "Dump machine EMAG 10-12-2026 (Fred)";

function syCyrb53(str, graine) {
  let h1 = 0xdeadbeef ^ graine, h2 = 0x41c6ce57 ^ graine;
  const imul = Math.imul;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = imul(h1 ^ ch, 2654435761);
    h2 = imul(h2 ^ ch, 1597334677);
  }
  h1 = imul(h1 ^ (h1 >>> 16), 2246822507) ^ imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = imul(h2 ^ (h2 >>> 16), 2246822507) ^ imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
function syHash(s) { s = String(s); return syCyrb53(s, 0).toString(36) + syCyrb53(s, 7919).toString(36) + s.length.toString(36); }
let h = Date.now();
function uid(prefix) { h += 1; return prefix + h.toString(36) + Math.random().toString(36).slice(2, 6); }
const decodeUtf8 = (buf) => buf.toString("utf8");

/* ---- programmes MODIFIÉS : [dossier, fichier, opId, wpd du dump] ---- */
const MODIFIES = [
  ["EMAG1 356x26", "L110_1_CBN_50013.SPF", "o-EMAG1-356X26RPI-OP10", "EMAG1/OP10/WKS.DIR/DV356X26_9848515480.WPD"],
  ["EMAG1 356x26", "L110_2_CBN_50013.SPF", "o-EMAG1-356X26RPI-OP10", "EMAG1/OP10/WKS.DIR/DV356X26_9848515480.WPD"],
  ["EMAG2 - DV356x26", "L110_CBN.SPF", "o-EMAG2-356X26RPI-OP10", "EMAG2/OP1020/WKS.DIR/DV356X26_012115672.WPD"],
  ["EMAG2 - DV356x26", "L120.SPF", "o-EMAG2-356X26RPI-OP20", "EMAG2/OP1020/WKS.DIR/DV356X26_012115672.WPD"],
  ["EMAG2 - DV356x26", "L140.SPF", "o-EMAG2-356X26RPI-OP40", "EMAG2/OP3040/WKS.DIR/DV356X26_012115672.WPD"],
  ["EMAG1 - 304x28", "L110_1_CBN.SPF", "o-EMAG1-304X28RPE-OP10", "EMAG1/OP10/WKS.DIR/DV304X28_9684116680.WPD"],
  ["EMAG1 - 304x28", "L110_2_CBN.SPF", "o-EMAG1-304X28RPE-OP10", "EMAG1/OP10/WKS.DIR/DV304X28_9684116680.WPD"],
  ["EMAG1 - 304x28", "L120_1.SPF", "o-EMAG1-304X28RPE-OP20", "EMAG1/OP20/WKS.DIR/DV304X28_9684116680.WPD"],
  ["EMAG1 - 304x28", "L120_2.SPF", "o-EMAG1-304X28RPE-OP20", "EMAG1/OP20/WKS.DIR/DV304X28_9684116680.WPD"],
  ["EMAG1 - 304x28", "L140_1.SPF", "o-EMAG1-304X28RPE-OP40", "EMAG1/OP40/WKS.DIR/DV304X28_9684116680.WPD"],
  ["EMAG1 - 304x28", "L150_1.SPF", "o-EMAG1-304X28RPE-OP40", "EMAG1/OP40/WKS.DIR/DV304X28_9684116680.WPD"],
];

/* ---- programmes NOUVEAUX : [dossier, fichier, opId, commentaire] ---- */
const NOUVEAUX = [
  ["EMAG3 - 330x28", "L110.SPF", "o-EMAG3-330X28RPEK0-OP10", ""],
  ["EMAG3 - 330x28", "L120.SPF", "o-EMAG3-330X28RPEK0-OP20", ""],
  ["EMAG3 - 330x28", "L140.SPF", "o-EMAG3-330X28RPEK0-OP40", ""],
];

/* ---- lectures ---- */
const texts = {};
for (const [dossier, fichier, , wpd] of MODIFIES) {
  texts[fichier + "|" + wpd] = decodeUtf8(readFileSync(join(PROG, "EMAG Programmes 10-12-26", wpd, fichier)));
}
for (const [dossier, fichier] of NOUVEAUX) {
  texts[fichier + "|nouveau"] = decodeUtf8(readFileSync(join(PROG, dossier, fichier)));
}

const SUPABASE_REF = "cxjfyaorkkxemjnollnj";
const token = readFileSync(process.env.HOME + "/.supabase/access-token", "utf8").trim().replace(/\r/g, "");
async function sql(query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${SUPABASE_REF}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error("SQL " + r.status + " : " + t.slice(0, 400));
  return JSON.parse(t);
}

/* ---- état actuel : shards pg des OPs cibles + tree ---- */
const opsCibles = [...new Set([...MODIFIES.map(m => m[2]), ...NOUVEAUX.map(n => n[2])])];
const shardsActuels = await sql(`select id, body, rev from sync_shards where espace='${ES}' and kind='pg' and (${opsCibles.map(o => `id like 'pg:${o}:%'`).join(" or ")})`);
const parOp = {};
for (const s of shardsActuels) {
  const opId = s.id.split(":")[1];
  const bodyObj = typeof s.body === "string" ? JSON.parse(s.body) : s.body;
  (parOp[opId] = parOp[opId] || []).push({ id: s.id, body: bodyObj, rev: s.rev });
}

const [tree] = await sql(`select body, rev, seq from sync_shards where espace='${ES}' and id='tree'`);
const arbre = typeof tree.body === "string" ? JSON.parse(tree.body) : tree.body;

/* ---- construction des mises à jour ---- */
const majShards = [];   // { id, body, rev }
const blobs = [];
const faits = [];

for (const [dossier, fichier, opId, wpd] of MODIFIES) {
  const shard = (parOp[opId] || []).find(s => s.body && s.body.nom === fichier);
  if (!shard) throw new Error("programme introuvable dans l'outil : " + fichier + " sur " + opId);
  const texte = texts[fichier + "|" + wpd];
  if (texte.includes("\uFFFD")) console.log(`  ⚠ caractère invalide remplacé : ${fichier}`);
  const sha = syHash(texte);
  const v1 = shard.body.versions[0];
  if (v1.sha === sha) throw new Error("contenu identique à v1, rien à déposer : " + fichier);
  const corps = JSON.parse(JSON.stringify(shard.body));
  // v1 refermée
  v1.enMachineJusqua = JOUR;
  v1.periodesMachine = (v1.periodesMachine || [{ depuis: v1.dateAjout }]).map(p =>
    Object.assign({}, p, { jusqua: JOUR }));
  // v2 déposée
  corps.versions.push({
    id: uid("pv"),
    numero: corps.versions.reduce((m, v) => Math.max(m, v.numero || 0), 0) + 1,
    nomFichier: fichier,
    dateAjout: JOUR,
    dateAjoutISO: JOUR + "T00:00:00.000Z",
    source: SOURCE,
    statut: "en_machine",
    statutAvantMachine: "analyse",
    enMachineDepuis: JOUR,
    enMachineJusqua: null,
    periodesMachine: [{ depuis: JOUR }],
    commentaire: "",
    contenuRef: "§pj§" + sha,
    sha,
    taille: [...texte].length,
    nbLignes: texte.split(/\r?\n/).length,
    notes: [],
  });
  corps.modifieLe = new Date().toISOString();
  majShards.push({ id: shard.id, body: corps, rev: shard.rev });
  blobs.push({ sha, data: texte, taille: [...texte].length });
  faits.push({ op: opId, fichier: fichier + " v" + corps.versions[corps.versions.length - 1].numero, sha, taille: [...texte].length });
}

const pgShards = [];   // nouveaux (330)
const opIds330 = new Set();
for (const [dossier, fichier, opId, comm] of NOUVEAUX) {
  const texte = texts[fichier + "|nouveau"];
  if (texte.includes("\uFFFD")) console.log(`  ⚠ caractère invalide remplacé : ${fichier}`);
  if ((parOp[opId] || []).some(s => s.body && s.body.nom === fichier)) throw new Error("programme déjà présent : " + fichier + " sur " + opId);
  const sha = syHash(texte);
  const pgId = uid("pg");
  const version = {
    id: uid("pv"),
    numero: 1,
    nomFichier: fichier,
    dateAjout: JOUR,
    dateAjoutISO: JOUR + "T00:00:00.000Z",
    source: SOURCE,
    statut: "en_machine",
    statutAvantMachine: "analyse",
    enMachineDepuis: JOUR,
    enMachineJusqua: null,
    periodesMachine: [{ depuis: JOUR }],
    commentaire: "",
    contenuRef: "§pj§" + sha,
    sha,
    taille: [...texte].length,
    nbLignes: texte.split(/\r?\n/).length,
    notes: [],
  };
  const corps = {
    id: pgId,
    nom: fichier,
    commentaire: comm,
    creeLe: new Date().toISOString(),
    modifieLe: new Date().toISOString(),
    versions: [version],
  };
  pgShards.push({ id: `pg:${opId}:${pgId}`, body: corps });
  blobs.push({ sha, data: texte, taille: [...texte].length });
  opIds330.add(opId);
  faits.push({ op: opId, fichier: fichier + " v1 (nouveau)", sha, taille: [...texte].length });
}

/* ---- tree : ajouter programmeIds sur les OPs 330 vides ---- */
let touches = 0;
for (const ligne of arbre) {
  for (const ref of ligne.references || []) {
    for (const op of ref.ops || []) {
      if (!opIds330.has(op.id)) continue;
      if (op.programmeIds && op.programmeIds.length) throw new Error("OP a déjà des programmes : " + op.id);
      op.programmeIds = pgShards.filter(s => s.id.startsWith(`pg:${op.id}:`)).map(s => s.body.id);
      touches++;
    }
  }
}
if (touches !== opIds330.size) throw new Error(`OPs 330 touchées ${touches} ≠ attendues ${opIds330.size}`);

/* ---- SQL final : une transaction ---- */
const dq = (tag, s) => { if (s.includes(tag)) throw new Error("tag " + tag + " présent dans le contenu"); return tag + s + tag; };
const jsonTree = dq("$tree$", JSON.stringify(arbre));
const linesBlobs = blobs.map(b =>
  `('${b.sha}', ${dq("$b" + b.sha.slice(0, 6) + "$", b.data)}, ${b.taille}, '${AUTEUR}', now())`).join(",\n  ");
const updatesShards = majShards.map(s =>
  `('${ES}', '${s.id}', 'pg', ${dq("$pg$", JSON.stringify(s.body))}::jsonb, ${s.rev + 1}, nextval('sync_seq'), false, '${AUTEUR}', now())`).join(",\n  ");
const insertsShards = pgShards.map(s =>
  `('${ES}', '${s.id}', 'pg', ${dq("$pg$", JSON.stringify(s.body))}::jsonb, 1, nextval('sync_seq'), false, '${AUTEUR}', now())`).join(",\n  ");

const sqlFinal = `-- Généré par scripts/pg_inject2.mjs le ${JOUR} — maj machine 10-12-2026 : ${majShards.length} versions déposées, ${pgShards.length} nouveaux programmes, ${blobs.length} blobs.
begin;
do $do$
declare n int;
begin
  update sync_shards set
      body = ${jsonTree}::jsonb,
      rev = rev + 1, seq = nextval('sync_seq'), supprime = false,
      modifie_par = '${AUTEUR}', modifie_le = now()
    where espace = '${ES}' and id = 'tree' and rev = ${tree.rev};
  get diagnostics n = row_count;
  if n = 0 then raise exception 'tree : rev attendue ${tree.rev} non trouvée (écriture concurrente ?), rien ecrit'; end if;
  update sync_shards set
      body = v.body, rev = v.rev, seq = v.seq, supprime = false,
      modifie_par = v.modifie_par, modifie_le = now()
    from (values
      ${updatesShards}
    ) as v(espace, id, kind, body, rev, seq, supprime, modifie_par, modifie_le)
    where sync_shards.espace = v.espace and sync_shards.id = v.id
      and sync_shards.rev = v.rev - 1;
  get diagnostics n = row_count;
  if n <> ${majShards.length} then raise exception 'shards maj : % sur % seulement (rev concurrente ?), rollback', n, ${majShards.length}; end if;
end
$do$;
insert into sync_blobs (sha, data, taille, cree_par, cree_le) values
  ${linesBlobs}
  on conflict (sha) do nothing;
insert into sync_shards (espace, id, kind, body, rev, seq, supprime, modifie_par, modifie_le) values
  ${insertsShards}
  on conflict (espace, id) do update set
    body = excluded.body, rev = excluded.rev, seq = excluded.seq, supprime = false,
    modifie_par = excluded.modifie_par, modifie_le = now();
commit;`;

writeFileSync(join(RACINE, "scripts", "pg_inject2.sql"), sqlFinal, "utf8");
console.log(`OK : ${majShards.length} versions déposées, ${pgShards.length} nouveaux programmes (330), ${blobs.length} blobs, tree rev ${tree.rev} -> ${tree.rev + 1}`);
console.log("SQL écrit : scripts/pg_inject2.sql (" + Math.round(sqlFinal.length / 1024) + " Ko)");
for (const f of faits) console.log(`  ${f.op}  ${f.fichier}  sha=${f.sha}  ${f.taille} car`);
