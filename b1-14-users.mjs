import { Client } from "pg";
const client = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
await client.connect();
const r = await client.query(`SELECT role, COUNT(*) FROM "AuthUser" GROUP BY role ORDER BY role`);
console.log("Roles:", r.rows.map(x=>`${x.role}=${x.count}`).join(", "));
const u = await client.query(`SELECT email, role, active, "linkedEntityType" FROM "AuthUser" WHERE active = true ORDER BY role LIMIT 20`);
for (const x of u.rows) console.log(` ${x.role.padEnd(9)} | ${x.email} | linked=${x.linkedEntityType||'-'}`);
await client.end();