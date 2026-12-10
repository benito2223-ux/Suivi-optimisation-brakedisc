// Vérification post-écriture (lecture seule)
import { readFileSync } from "node:fs";
const token = readFileSync(process.env.HOME + "/.supabase/access-token", "utf8").trim().replace(/\r/g, "");
async function sql(query) {
  const r = await fetch("https://api.supabase.com/v1/projects/cxjfyaorkkxemjnollnj/database/query", {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error("SQL " + r.status + " : " + t.slice(0, 500));
  return JSON.parse(t);
}
const tree = await sql(`select rev, seq, modifie_par, modifie_le from sync_shards where espace='prod' and id='tree'`);
console.log("tree :", JSON.stringify(tree[0]));
const l120 = await sql(`select body->>'nom' as nom, body->'versions' as versions from sync_shards where espace='prod' and id like 'pg:o-EMAG2-356X26RPI-OP20:%'`);
const versions = typeof l120[0].versions === "string" ? JSON.parse(l120[0].versions) : l120[0].versions;
for (const v of versions) {
  console.log(`L120 EMAG2 : v${v.numero} ${v.statut} sha=${String(v.sha).slice(0, 16)} enMachine ${v.enMachineDepuis || "-"} → ${v.enMachineJusqua || "en cours"} periodes=${JSON.stringify(v.periodesMachine)}`);
}
const r330 = await sql(`select id, body->>'nom' as nom, jsonb_array_length(body->'versions') as nv, body->'versions'->0->>'statut' as st from sync_shards where espace='prod' and kind='pg' and id like 'pg:o-EMAG3-330X28RPEK0:%'`);
console.log("shards 330 :", r330.map(x => `${x.nom} v${x.nv} ${x.st}`).join(", "));
// tree : programmeIds sur les OPs 330
const tb = await sql(`select body from sync_shards where espace='prod' and id='tree'`);
const arbre = typeof tb[0].body === "string" ? JSON.parse(tb[0].body) : tb[0].body;
let n = 0;
for (const ligne of arbre) for (const ref of ligne.references || []) for (const op of ref.ops || []) {
  if (op.id && op.id.startsWith("o-EMAG3-330X28RPEK0")) { console.log(op.id, "programmes:", (op.programmeIds || []).length); n++; }
}
console.log("OPs 330 vues :", n);
const nb = await sql(`select count(*)::int as n from sync_shards where espace='prod' and kind='pg'`);
console.log("total shards pg prod :", nb[0].n);
