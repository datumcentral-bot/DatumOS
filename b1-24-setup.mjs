import { Client } from "pg";
import { randomBytes } from "crypto";
const c = new Client({ connectionString: "postgresql://neondb_owner:npg_cvU8zG1HKaCg@ep-silent-morning-b81s4sx7-pooler.c-14.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require" });
const cuid = () => randomBytes(16).toString("hex");
await c.connect();
const PID = "4d02d2398e5988364b8f5b25c0be2fb3";
const ids = { doc: cuid(), qa: cuid(), deliv: cuid() };

await c.query(`INSERT INTO "Document" (id,"projectId","fileName","projectCode",discipline,zone,"docType",revision,status,"cdeState",suitability,folder,"clientVisible","fileSizeKb","uploadedBy","createdAt")
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NOW())`,
  [ids.doc, PID, "B24-TEMP-TEST.md", "HURL-001", "BIM", "UNVERIFIED", "DOCUMENT", "P01", "WIP", "S0", "S0", "B24-TEST", false, 1, "B24-TEST"]);

await c.query(`INSERT INTO "BimVerifyCheck" (id,"projectId",category,"checkItem",status,"result",notes,"checkedBy","createdAt","updatedAt")
  VALUES ($1,$2,$3,$4,$5,NULL,$6,$7,NOW(),NOW())`,
  [ids.qa, PID, "B24_TEST", "B24 temp QA check", "PENDING", "temp", "B24-TEST"]);

await c.query(`INSERT INTO "Deliverable" (id,"projectId",title,description,"dueDate",status,discipline,format,"createdAt")
  VALUES ($1,$2,$3,$4,NULL,$5,$6,$7,NOW())`,
  [ids.deliv, PID, "B24-TEMP-DELIVERABLE", "temp", "PREPARATION", "BIM", "PDF"]);

console.log("TEMP_IDS=" + JSON.stringify(ids));
await c.end();