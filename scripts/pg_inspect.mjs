// Inspection complète + correction v1 (refermer les périodes machine)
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
const tous = await sql(`select id, body->>'nom' as nom, jsonb_array_length(body->'versions') as nv, rev from sync_shards where espace='prod' and kind='pg' order by id`);
console.log("=== tous les shards pg prod (" + tous.length + ") ===");
for (const s of tous) console.log(`${s.id}  ${s.nom}  v${s.nv}  rev=${s.rev}`);
