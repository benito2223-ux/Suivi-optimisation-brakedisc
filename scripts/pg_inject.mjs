/* Injection des programmes CN dans l'outil (shards kind='pg' + sync_blobs + tree).
   Reproduit exactement le comportement de pgDeposerVersion (v4.174.1) côté serveur :
   - empreinte = syHash du client (copié verbatim), calculée sur le texte décodé utf8/replace
     (identique à Blob.text() du navigateur) ;
   - corps de programme = normalizeProgramme / normalizeProgrammeVersion (champs exacts) ;
   - tree : ajout de programmeIds sur les OPs cibles, rev+1 gardée par rev=111 (optimiste) ;
   - sync_blobs : déduplication par sha.
   Génère scripts/pg_inject.sql (une transaction DO $$). N'exécute rien. */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RACINE = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const PROG = join(RACINE, "Programmes");
const ES = "prod";
const AUTEUR = "Nova (inventaire programmes 356/304/268, 01/12/2026)";
const JOUR = "2026-12-01";

/* ---- empreinte du client, copiée verbatim de bilan_economique.html ---- */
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
const b36 = (n) => n.toString(36);
let h = Date.now();
function uid(prefix) { h += 1; return prefix + h.toString(36) + Math.random().toString(36).slice(2, 6); }

const decodeUtf8 = (buf) => buf.toString("utf8"); // remplace les octets invalides par U+FFFD, comme Blob.text()

/* ---- mapping : [dossier, fichier, opId, commentaireProgramme] ---- */
const M = [
  // EMAG 1 / 356x26 RPI — côté 1 et côté 2
  ["EMAG1 356x26", "L110_1_CBN_50013.SPF", "o-EMAG1-356X26RPI-OP10", "Côté 1 (référence)"],
  ["EMAG1 356x26", "L110_2_CBN_50013.SPF", "o-EMAG1-356X26RPI-OP10", "Côté 2"],
  ["EMAG1 356x26", "L120_11.SPF", "o-EMAG1-356X26RPI-OP20", "Côté 1 (référence)"],
  ["EMAG1 356x26", "L120_22.SPF", "o-EMAG1-356X26RPI-OP20", "Côté 2"],
  ["EMAG1 356x26", "L130_11_K_SUB1.SPF", "o-EMAG1-356X26RPI-OP30", "Côté 1 (référence)"],
  ["EMAG1 356x26", "L130_11_K_SUB2.SPF", "o-EMAG1-356X26RPI-OP30", "Côté 2"],
  ["EMAG1 356x26", "L140_1.SPF", "o-EMAG1-356X26RPI-OP40", "Côté 1 (référence)"],
  ["EMAG1 356x26", "L140_2.SPF", "o-EMAG1-356X26RPI-OP40", "Côté 2"],
  // EMAG 2 / 356x26 RPI — une seule série
  ["EMAG2 - DV356x26", "L110_CBN.SPF", "o-EMAG2-356X26RPI-OP10", ""],
  ["EMAG2 - DV356x26", "L120.SPF", "o-EMAG2-356X26RPI-OP20", ""],
  ["EMAG2 - DV356x26", "L130_11_K_SUB1.SPF", "o-EMAG2-356X26RPI-OP30", ""],
  ["EMAG2 - DV356x26", "L140.SPF", "o-EMAG2-356X26RPI-OP40", ""],
  // EMAG 1 / 304x28 RPE — pas d'OP30 dans la référence (L130 non injectés)
  ["EMAG1 - 304x28", "L110_1_CBN.SPF", "o-EMAG1-304X28RPE-OP10", "Côté 1 (référence)"],
  ["EMAG1 - 304x28", "L110_2_CBN.SPF", "o-EMAG1-304X28RPE-OP10", "Côté 2"],
  ["EMAG1 - 304x28", "L120_1.SPF", "o-EMAG1-304X28RPE-OP20", "Côté 1 (référence)"],
  ["EMAG1 - 304x28", "L120_2.SPF", "o-EMAG1-304X28RPE-OP20", "Côté 2"],
  ["EMAG1 - 304x28", "L140_1.SPF", "o-EMAG1-304X28RPE-OP40", "Côté 1 (référence)"],
  ["EMAG1 - 304x28", "L150_1.SPF", "o-EMAG1-304X28RPE-OP40", "Côté 2 (droite)"],
  // PCI 4 / 268x12
  ["PCI 4 - DP268X12", "O2681 - OP10", "o-PCI4-268X12-OP10", ""],
  ["PCI 4 - DP268X12", "O2682 - OP20", "o-PCI4-268X12-OP20", ""],
  ["PCI 4 - DP268X12", "O2681-OP30", "o-PCI4-268X12-OP30", ""],
  ["PCI 4 - DP268X12", "O2687 - OP40", "o-PCI4-268X12-OP40", ""],
];

/* ---- lecture + corps de programme ---- */
const pgShards = [];   // { id, body }
const blobs = [];      // { sha, data, taille }
const opIds = new Set();
const faits = [];

for (const [dossier, fichier, opId, comm] of M) {
  const buf = readFileSync(join(PROG, dossier, fichier));
  const texte = decodeUtf8(buf);
  if (texte.includes("�")) console.log(`  ⚠ caractère invalide remplacé (décode utf8) : ${fichier}`);
  if (texte.length === 0) throw new Error("fichier vide : " + fichier);
  const sha = syHash(texte);
  const pgId = uid("pg");
  const version = {
    id: uid("pv"),
    numero: 1,
    nomFichier: fichier,
    dateAjout: JOUR,
    dateAjoutISO: JOUR + "T00:00:00.000Z",
    source: "Fichiers machine",
    statut: "en_machine",
    statutAvantMachine: "analyse",
    enMachineDepuis: JOUR,
    enMachineJusqua: null,
    periodesMachine: [{ depuis: JOUR }],
    commentaire: "",
    contenuRef: "§pj§" + sha,
    sha,
    taille: texte.length,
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
  opIds.add(opId);
  faits.push({ op: opId, fichier, sha, taille: [...texte].length, lignes: version.nbLignes });
}

/* ---- tree : récupérer, modifier, revérifier ---- */
const SUPABASE_REF = "cxjfyaorkkxemjnollnj";
const token = readFileSync(process.env.HOME + "/.supabase/access-token", "utf8").trim().replace(/\r/g, "");
async function sql(query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${SUPABASE_REF}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error("SQL " + r.status + " : " + t.slice(0, 300));
  return JSON.parse(t);
}

const [tree] = await sql(`select body, rev, seq from sync_shards where espace='${ES}' and id='tree'`);
console.log(`tree rev=${tree.rev} seq=${tree.seq}`);

const arbre = typeof tree.body === "string" ? JSON.parse(tree.body) : tree.body;
let touches = 0;
for (const ligne of arbre) {
  for (const ref of ligne.references || []) {
    for (const op of ref.ops || []) {
      if (!opIds.has(op.id)) continue;
      if (op.programmeIds && op.programmeIds.length) throw new Error("OP a déjà des programmes : " + op.id);
      op.programmeIds = pgShards.filter(s => s.id.startsWith(`pg:${op.id}:`)).map(s => s.body.id);
      touches++;
    }
  }
}
if (touches !== opIds.size) throw new Error(`OPs touchées ${touches} ≠ attendues ${opIds.size}`);

/* ---- SQL final, une transaction ---- */
const dq = (tag, s) => { if (s.includes(tag)) throw new Error("tag " + tag + " présent dans le contenu"); return tag + s + tag; };
const jsonTree = dq("$tree$", JSON.stringify(arbre));
const linesBlobs = blobs.map(b =>
  `('${b.sha}', ${dq("$b" + b.sha.slice(0, 6) + "$", b.data)}, ${b.taille}, '${AUTEUR}', now())`).join(",\n  ");
const linesShards = pgShards.map(s =>
  `('${ES}', '${s.id}', 'pg', ${dq("$pg$", JSON.stringify(s.body))}::jsonb, 1, nextval('sync_seq'), false, '${AUTEUR}', now())`).join(",\n  ");

const sqlFinal = `-- Généré par scripts/pg_inject.mjs le ${JOUR} — ${pgShards.length} programmes, ${blobs.length} blobs.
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
end
$do$;
insert into sync_blobs (sha, data, taille, cree_par, cree_le) values
  ${linesBlobs}
  on conflict (sha) do nothing;
insert into sync_shards (espace, id, kind, body, rev, seq, supprime, modifie_par, modifie_le) values
  ${linesShards}
  on conflict (espace, id) do update set
    body = excluded.body, rev = excluded.rev, seq = excluded.seq, supprime = false,
    modifie_par = excluded.modifie_par, modifie_le = now();
commit;`;

writeFileSync(join(RACINE, "scripts", "pg_inject.sql"), sqlFinal, "utf8");
console.log(`OK : ${pgShards.length} programmes sur ${opIds.size} OPs, ${blobs.length} blobs, tree rev ${tree.rev} -> ${tree.rev + 1}`);
console.log("SQL écrit : scripts/pg_inject.sql (" + Math.round(sqlFinal.length / 1024) + " Ko)");
for (const f of faits) console.log(`  ${f.op}  ${f.fichier}  sha=${f.sha}  ${f.taille} car, ${f.lignes} lignes`);
