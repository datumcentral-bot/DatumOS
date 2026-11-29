import { Client } from "pg";
const c = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
await c.connect();

const HURL_PID = "4d02d2398e5988364b8f5b25c0be2fb3";
const HURL_CID = "50163065c6957a22f737ded0746ae65c";

console.log("=== CLIENTS ===");
const cl = await c.query(`SELECT id,"companyName",status FROM "Client" ORDER BY status,"companyName"`);
for (const r of cl.rows) console.log(` ${r.status.padEnd(9)} ${r.companyName} (${r.id.slice(0,8)})`);

console.log("\n=== PROJECTS ===");
const pj = await c.query(`SELECT id,name,code,status,"clientId" FROM "Project" ORDER BY status,code`);
for (const r of pj.rows) console.log(` ${r.status.padEnd(9)} ${r.code} | ${r.name} (${r.id.slice(0,8)})`);

console.log("\n=== HURL REFERENCE COUNTS ===");
const checks = [
  ["Task", `SELECT COUNT(*) n FROM "Task" WHERE "projectId"=$1`, [HURL_PID]],
  ["Milestone", `SELECT COUNT(*) n FROM "Milestone" WHERE "projectId"=$1`, [HURL_PID]],
  ["Document", `SELECT COUNT(*) n FROM "Document" WHERE "projectId"=$1`, [HURL_PID]],
  ["Risk", `SELECT COUNT(*) n FROM "Risk" WHERE "projectId"=$1`, [HURL_PID]],
  ["Invoice", `SELECT COUNT(*) n FROM "Invoice" WHERE "projectId"=$1`, [HURL_PID]],
  ["Clash", `SELECT COUNT(*) n FROM "Clash" WHERE "projectId"=$1`, [HURL_PID]],
  ["Bep", `SELECT COUNT(*) n FROM "Bep" WHERE "projectId"=$1`, [HURL_PID]],
  ["Midp", `SELECT COUNT(*) n FROM "Midp" WHERE "projectId"=$1`, [HURL_PID]],
  ["Tidp", `SELECT COUNT(*) n FROM "Tidp" WHERE "projectId"=$1`, [HURL_PID]],
  ["Eir", `SELECT COUNT(*) n FROM "Eir" WHERE "projectId"=$1`, [HURL_PID]],
  ["Air", `SELECT COUNT(*) n FROM "Air" WHERE "projectId"=$1`, [HURL_PID]],
  ["LodSpec", `SELECT COUNT(*) n FROM "LodSpec" WHERE "projectId"=$1`, [HURL_PID]],
  ["CdeDoc", `SELECT COUNT(*) n FROM "CdeDocument" WHERE "projectId"=$1`, [HURL_PID]],
  ["Proposal", `SELECT COUNT(*) n FROM "Proposal" WHERE "projectId"=$1`, [HURL_PID]],
  ["Quotation", `SELECT COUNT(*) n FROM "Quotation" WHERE "projectId"=$1`, [HURL_PID]],
];
for (const [name, sql, params] of checks) {
  try { const r = await c.query(sql, params); console.log(` ${name.padEnd(12)} ${r.rows[0].n}`); }
  catch (e) { console.log(` ${name.padEnd(12)} ERR ${e.message.substring(0,50)}`); }
}
await c.end();