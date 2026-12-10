// Corrige la fermeture des v1 : enMachineJusqua = 2026-12-10 + periodesMachine close (11 shards, garde par rev)
import { readFileSync } from "node:fs";
const token = readFileSync(process.env.HOME + "/.supabase/access-token", "utf8").trim().replace(/\r/g, "");
const JOUR = "2026-12-10";
const AUTEUR = "Hermes (maj programmes machine 10-12-2026)";
const IDS = [
  "pg:o-EMAG1-304X28RPE-OP10:pgmx4xa598swjv", "pg:o-EMAG1-304X28RPE-OP10:pgmx4xa59aeuj8",
  "pg:o-EMAG1-304X28RPE-OP20:pgmx4xa59c1qdq", "pg:o-EMAG1-304X28RPE-OP20:pgmx4xa59euf3g",
  "pg:o-EMAG1-304X28RPE-OP40:pgmx4xa59gnu6j", "pg:o-EMAG1-304X28RPE-OP40:pgmx4xa59i4ad2",
  "pg:o-EMAG1-356X26RPI-OP10:pgmx4xa58kph0r", "pg:o-EMAG1-356X26RPI-OP10:pgmx4xa58mtoqq",
  "pg:o-EMAG2-356X26RPI-OP10:pgmx4xa590gfy7", "pg:o-EMAG2-356X26RPI-OP20:pgmx4xa592s0xm",
  "pg:o-EMAG2-356X26RPI-OP40:pgmx4xa5962y4j",
];
async function sql(query) {
  const r = await fetch("https://api.supabase.com/v1/projects/cxjfyaorkkxemjnollnj/database/query", {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error("SQL " + r.status + " : " + t.slice(0, 400));
  return JSON.parse(t);
}
const rows = await sql(`select id, body, rev from sync_shards where espace='prod' and kind='pg' and id in (${IDS.map(i => `'${i}'`).join(",")})`);
if (rows.length !== IDS.length) throw new Error("shards trouvés " + rows.length + " ≠ " + IDS.length);
const values = [];
for (const s of rows) {
  const body = typeof s.body === "string" ? JSON.parse(s.body) : s.body;
  const v1 = body.versions[0];
  if (v1.numero !== 1) throw new Error(s.id + " : versions[0] n'est pas v1");
  v1.enMachineJusqua = JOUR;
  const p = v1.periodesMachine || [];
  for (const per of p) per.jusqua = JOUR;
  if (!p.length) v1.periodesMachine = [{ depuis: v1.dateAjout || "2026-12-01", jusqua: JOUR }];
  values.push(`('prod', '${s.id}', 'pg', $pg$${JSON.stringify(body)}$pg$::jsonb, ${s.rev + 1}, nextval('sync_seq'), false, '${AUTEUR}', now())`);
}
const sqlTxt = `begin;
update sync_shards set
    body = v.body, rev = v.rev, seq = v.seq, supprime = false,
    modifie_par = v.modifie_par, modifie_le = now()
  from (values
    ${values.join(",\n    ")}
  ) as v(espace, id, kind, body, rev, seq, supprime, modifie_par, modifie_le)
  where sync_shards.espace = v.espace and sync_shards.id = v.id and sync_shards.rev = v.rev - 1;
commit;`;
await sql(sqlTxt);
console.log("11 shards mis à jour (v1 refermée au " + JOUR + ")");
// Vérification
const verif = await sql(`select id, body->'versions'->0->>'enMachineJusqua' as ferme,
  body->'versions'->0->'periodesMachine'->0->>'jusqua' as periode,
  body->'versions'->0->>'statut' as st, body->'versions'->1->>'numero' as v2
  from sync_shards where espace='prod' and kind='pg' and id in (${IDS.map(i => `'${i}'`).join(",")})`);
for (const v of verif) console.log(`${v.id.split(":")[1]}  v1 ferme=${v.ferme} periode=${v.periode} statut=${v.st} + v${v.v2}`);
