import { Client } from "pg";
const c = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
await c.connect();
const PID="4d02d2398e5988364b8f5b25c0be2fb3";
// cleanup temp records + their audit logs
await c.query(`DELETE FROM "ActivityLog" WHERE  "entityId" IN ('678b1562cfbcaaeb356927bbab32fdc9','6c9e00bf4975ec2c08dbdd90f732f7aa','b72414952ae60ceb538535215c266be3')`);
await c.query(`DELETE FROM "Document" WHERE id='678b1562cfbcaaeb356927bbab32fdc9'`);
await c.query(`DELETE FROM "BimVerifyCheck" WHERE id='6c9e00bf4975ec2c08dbdd90f732f7aa'`);
await c.query(`DELETE FROM "Deliverable" WHERE id='b72414952ae60ceb538535215c266be3'`);
const r = await c.query(`SELECT
 (SELECT COUNT(*) FROM "Document" WHERE "projectId"=$1) docs,
 (SELECT COUNT(*) FROM "BimVerifyCheck" WHERE "projectId"=$1) qa,
 (SELECT COUNT(*) FROM "Deliverable" WHERE "projectId"=$1) deliv,
 (SELECT COUNT(*) FROM "Deliverable" WHERE "projectId"=$1 AND status='CLIENT_ACCEPTED') accepted,
 (SELECT COUNT(*) FROM "ModelProduction" WHERE "projectId"=$1) models,
 (SELECT COUNT(*) FROM "Invoice" WHERE "projectId"=$1) invoices`, [PID]);
console.log("AFTER CLEANUP:", JSON.stringify(r.rows[0]));
await c.end();