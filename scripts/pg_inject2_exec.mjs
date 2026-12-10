// Exécute scripts/pg_inject2.sql sur la prod (une transaction) puis vérifie.
import { readFileSync } from "node:fs";
const token = readFileSync(process.env.HOME + "/.supabase/access-token", "utf8").trim().replace(/\r/g, "");
const sqlText = readFileSync(new URL("../scripts/pg_inject2.sql", import.meta.url), "utf8");
async function sql(query) {
  const r = await fetch("https://api.supabase.com/v1/projects/cxjfyaorkkxemjnollnj/database/query", {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error("SQL " + r.status + " : " + t.slice(0, 500));
  return t;
}
await sql(sqlText);
console.log("SQL appliqué sans erreur.");
// Vérifications
const verif = await sql(`select rev from sync_shards where espace='prod' and id='tree'`);
console.log("tree rev après écriture :", verif[0].rev, "(attendu 126)");
const l120 = await sql(`select body->>'nom' as nom,
  body->'versions' as versions
  from sync_shards where espace='prod' and id like 'pg:o-EMAG2-356X26RPI-OP20:%'`);
const p = typeof l120[0].versions === "string" ? JSON.parse(l120[0].versions) : l120[0].versions;
console.log("L120 EMAG2 :", p.map(v => `v${v.numero} ${v.statut} sha=${String(v.sha).slice(0,14)} enMachine ${v.enMachineDepuis||'-'} → ${v.enMachineJusqua||'en cours'}`).join(" | "));
const r330 = await sql(`select id, body->>'nom' as nom, jsonb_array_length(body->'versions') as nversions from sync_shards where espace='prod' and kind='pg' and id like 'pg:o-EMAG3-330X28RPEK0:%'`);
console.log("shards 330 :", r330.map(x => `${x.nom} v${x.nversions}`).join(", "));
const nb = await sql(`select count(*) as n from sync_shards where espace='prod' and kind='pg'`);
console.log("total shards pg prod :", nb[0].n);
