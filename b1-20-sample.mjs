import { Client } from "pg";
const c = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
await c.connect();
const r = await c.query(`SELECT "fileName", folder, discipline, "docType" FROM "Document" WHERE "projectId"=$1 LIMIT 6`, ["4d02d2398e5988364b8f5b25c0be2fb3"]);
for (const x of r.rows) console.log(JSON.stringify(x));
const empty = await c.query(`SELECT COUNT(*) n FROM "Document" WHERE "projectId"=$1 AND ("fileName"='' OR "fileName" IS NULL)`, ["4d02d2398e5988364b8f5b25c0be2fb3"]);
console.log("empty fileName count:", empty.rows[0].n);
await c.end();